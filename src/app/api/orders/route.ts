import { NextResponse } from "next/server";
import type { OrderRow } from "@/lib/db";
import { getModifierGroups } from "@/lib/modifiers";
import type { CategoryId, OrderItem, OrderItemModifier } from "@/lib/types";
import { CATEGORY_IDS } from "@/lib/types";
import {
  DEFAULT_PAYMENT_METHOD,
  appendPaymentToNote,
  isPaymentMethodId,
  paymentMethodLabel,
  type PaymentMethodId,
} from "@/lib/payments";
import { enforceRateLimit } from "@/lib/rateLimit";
import { supabase } from "@/lib/supabase";
import {
  sendTelegramMessage,
  type TelegramInlineKeyboardMarkup,
} from "@/lib/telegram";
import { isUuid, oneLine, sanitizeText } from "@/lib/validation";

export const runtime = "nodejs";

const MAX_ITEMS = 30;
const MAX_QTY = 20;
const MAX_MODIFIERS = 20;
const MAX_NOTE_LENGTH = 200;
const MAX_TABLE_LENGTH = 15;
const MAX_NAME_LENGTH = 120;

/**
 * The only modifier upcharges the menu defines: default options are free,
 * sizes/milks/extras add one of these fixed amounts. Anything else is a
 * tampered price and the whole order is rejected.
 */
const ALLOWED_MODIFIER_PRICES = new Set([0, 300, 400, 500, 600]);

interface ParsedItem {
  itemId: string;
  name: string;
  qty: number;
  modifiers: OrderItemModifier[];
}

interface MenuPriceRow {
  id: string;
  title: string | null;
  price: number | null;
  category: string | null;
  is_available: boolean | null;
}

type VerificationResult =
  | { ok: true; items: OrderItem[]; total: number }
  | { ok: false; error: string };

function parseTableNumber(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;

  const raw = oneLine(String(value)).replace(/^#+/, "");
  if (!raw || raw.length > MAX_TABLE_LENGTH) return null;
  if (!/^[0-9A-Za-z\u0531-\u0587_-]+$/.test(raw)) return null;

  return raw;
}

function parseModifiers(value: unknown): OrderItemModifier[] | null {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > MAX_MODIFIERS) return null;

  const modifiers: OrderItemModifier[] = [];

  for (const entry of value) {
    if (!entry || typeof entry !== "object") return null;

    const modifier = entry as Record<string, unknown>;
    const group = sanitizeText(modifier.group, 40);
    const option = sanitizeText(modifier.option, 80);
    const price = Number(modifier.price);

    if (!group || !option) return null;
    if (
      !Number.isFinite(price) ||
      !ALLOWED_MODIFIER_PRICES.has(Math.round(price))
    ) {
      return null;
    }

    modifiers.push({ group, option, price: Math.round(price) });
  }

  return modifiers;
}

function parseItems(value: unknown[]): ParsedItem[] | null {
  const items: ParsedItem[] = [];

  for (const entry of value) {
    if (!entry || typeof entry !== "object") return null;

    const item = entry as Record<string, unknown>;
    const itemId = typeof item.itemId === "string" ? item.itemId.trim() : "";
    const name = sanitizeText(item.name, MAX_NAME_LENGTH);
    const qty = Number(item.qty);
    const modifiers = parseModifiers(item.modifiers);

    if (!isUuid(itemId) || !name || modifiers === null) return null;
    if (!Number.isFinite(qty)) return null;

    const safeQty = Math.floor(qty);
    if (safeQty < 1 || safeQty > MAX_QTY) return null;

    items.push({ itemId, name, qty: safeQty, modifiers });
  }

  return items;
}

function toCategoryId(value: unknown): CategoryId {
  return typeof value === "string" &&
    (CATEGORY_IDS as readonly string[]).includes(value)
    ? (value as CategoryId)
    : "coffee";
}

/**
 * Matches each submitted modifier against the item's real modifier catalog
 * and uses the catalog price. A 600 AMD option cannot be claimed as a 300 AMD
 * one, and unknown labels are rejected outright.
 */
function validateModifiers(
  category: CategoryId,
  modifiers: OrderItemModifier[],
): OrderItemModifier[] | null {
  if (!modifiers.length) return [];

  const groups = getModifierGroups({ category });
  const usedSingleChoiceGroups = new Set<string>();
  const validated: OrderItemModifier[] = [];

  for (const modifier of modifiers) {
    const group = groups.find((candidate) => candidate.title === modifier.group);
    if (!group) return null;

    if (!group.multi) {
      if (usedSingleChoiceGroups.has(group.id)) return null;
      usedSingleChoiceGroups.add(group.id);
    }

    const option = group.options.find((candidate) => {
      const fullLabel = candidate.detail
        ? `${candidate.label} (${candidate.detail})`
        : candidate.label;
      return (
        candidate.label === modifier.option ||
        fullLabel === modifier.option
      );
    });
    if (!option || option.price !== modifier.price) return null;

    validated.push({
      group: group.title,
      option: modifier.option,
      price: option.price,
    });
  }

  return validated;
}

async function verifyItems(items: ParsedItem[]): Promise<VerificationResult> {
  if (!supabase) {
    return {
      ok: false,
      error: "Supabase-ը կարգավորված չէ։ Ստուգեք .env.local ֆայլը։",
    };
  }

  const ids = Array.from(new Set(items.map((item) => item.itemId)));
  const { data, error } = await supabase
    .from("menu_items")
    .select("id, title, price, category, is_available")
    .in("id", ids);

  if (error) {
    console.error("Supabase menu price lookup failed:", error);
    return {
      ok: false,
      error: "Ճաշացանկը ստուգել չհաջողվեց։ Փորձեք կրկին։",
    };
  }

  const rows = new Map<string, MenuPriceRow>();
  for (const row of (data ?? []) as MenuPriceRow[]) {
    rows.set(row.id, row);
  }

  const verified: OrderItem[] = [];
  let total = 0;

  for (const item of items) {
    const row = rows.get(item.itemId);
    if (!row) {
      return {
        ok: false,
        error: "Ուտեստներից մեկը չգտնվեց ճաշացանկում։ Թարմացրեք էջը։",
      };
    }
    if (row.is_available === false) {
      return {
        ok: false,
        error: "Ուտեստներից մեկը այժմ հասանելի չէ։",
      };
    }

    const basePrice = Math.max(0, Math.round(Number(row.price) || 0));
    const validatedModifiers = validateModifiers(
      toCategoryId(row.category),
      item.modifiers,
    );
    if (!validatedModifiers) {
      return {
        ok: false,
        error: "Ուտեստի հավելումների գինը սխալ է։",
      };
    }

    const modifierTotal = validatedModifiers.reduce(
      (sum, modifier) => sum + modifier.price,
      0,
    );
    const unitPrice = basePrice + modifierTotal;

    if (unitPrice <= 0) {
      return { ok: false, error: "Ուտեստի գինը սխալ է։" };
    }

    // The canonical menu title comes from the database, never from the
    // client, so item names cannot be abused as free-form spam.
    const name = sanitizeText(row.title, MAX_NAME_LENGTH) || item.name;

    verified.push({
      itemId: item.itemId,
      name,
      price: unitPrice,
      qty: item.qty,
      ...(validatedModifiers.length ? { modifiers: validatedModifiers } : {}),
    });
    total += unitPrice * item.qty;
  }

  if (total <= 0) {
    return { ok: false, error: "Պատվերի գումարը սխալ է։" };
  }

  return { ok: true, items: verified, total };
}

/**
 * Telegram limits callback_data to 64 bytes, so the short unique order number
 * is used as the reference while the Armenian status label is kept intact.
 * The webhook accepts both order numbers and full UUIDs.
 */
function orderStatusKeyboard(
  orderNumber: number,
): TelegramInlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        {
          text: "👨‍🍳 Պատրաստվում է",
          callback_data: `status:${orderNumber}:Պատրաստվում է`,
        },
        {
          text: "✅ Մատուցված է",
          callback_data: `status:${orderNumber}:Մատուցված է`,
        },
      ],
    ],
  };
}

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "orders", { limit: 5 });
  if (limited) return limited;

  try {
    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    const rawTable = body?.tableNumber;
    const tableNumber = parseTableNumber(rawTable);
    if (!tableNumber) {
      const missing =
        rawTable === undefined ||
        rawTable === null ||
        (typeof rawTable === "string" && !rawTable.trim());
      return NextResponse.json(
        {
          error: missing
            ? "Սեղանի համարը պարտադիր է։"
            : "Սեղանի համարը սխալ է։ Այն պետք է լինի 1–15 նիշ։",
        },
        { status: 400 },
      );
    }

    const rawItems = body?.items;
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return NextResponse.json(
        { error: "Պատվերը դատարկ է։" },
        { status: 400 },
      );
    }
    if (rawItems.length > MAX_ITEMS) {
      return NextResponse.json(
        { error: "Պատվերը պարունակում է չափազանց շատ ուտեստներ։" },
        { status: 400 },
      );
    }

    const items = parseItems(rawItems);
    if (!items) {
      return NextResponse.json(
        { error: "Պատվերի ուտեստների տվյալները սխալ են։" },
        { status: 400 },
      );
    }

    const kitchenNote = sanitizeText(body?.note, MAX_NOTE_LENGTH);

    const rawPaymentMethod = body?.paymentMethod;
    if (
      rawPaymentMethod !== undefined &&
      rawPaymentMethod !== null &&
      !isPaymentMethodId(rawPaymentMethod)
    ) {
      return NextResponse.json(
        { error: "Վճարման եղանակը սխալ է։" },
        { status: 400 },
      );
    }

    const paymentMethod: PaymentMethodId = isPaymentMethodId(rawPaymentMethod)
      ? rawPaymentMethod
      : DEFAULT_PAYMENT_METHOD;

    if (!supabase) {
      return NextResponse.json(
        {
          error:
            "Supabase-ը կարգավորված չէ։ Ստուգեք .env.local ֆայլը։",
        },
        { status: 503 },
      );
    }

    const verification = await verifyItems(items);
    if (!verification.ok) {
      return NextResponse.json(
        { error: verification.error },
        { status: 400 },
      );
    }

    const { items: verifiedItems, total: totalPrice } = verification;

    // The browser-sent total is only a tamper check; the stored amount is
    // always the one recalculated from Supabase prices above.
    const clientTotal = Number(body?.totalPrice);
    if (
      !Number.isFinite(clientTotal) ||
      clientTotal <= 0 ||
      Math.round(clientTotal) !== totalPrice
    ) {
      return NextResponse.json(
        {
          error:
            "Պատվերի գումարը չի համապատասխանում ճաշացանկի գներին։ Թարմացրեք էջը և փորձեք կրկին։",
        },
        { status: 400 },
      );
    }

    const note = appendPaymentToNote(kitchenNote, paymentMethod);

    const { data, error } = await supabase
      .from("orders")
      .insert({
        table_number: tableNumber,
        items: verifiedItems,
        total_price: totalPrice,
        note,
        status: "Նոր",
      })
      // Returning the inserted row (including the database-generated
      // order_number) keeps the client's active order state in sync.
      .select(
        "id, order_number, table_number, items, total_price, note, status, created_at",
      )
      .single();

    if (error || !data) {
      console.error("Supabase order insert failed:", error);
      return NextResponse.json(
        { error: "Պատվերը չհաջողվեց պահել։ Փորձեք կրկին։" },
        { status: 500 },
      );
    }

    const order = data as OrderRow;

    const message = [
      `🔔 ՆՈՐ ՊԱՏՎԵՐ #${order.order_number}`,
      `🪑 Սեղան: ${order.table_number}`,
      "📋 Պատվեր:",
      ...verifiedItems.flatMap((item) => {
        const line = `- ${item.name} x${item.qty} (${item.price} ֏)`;
        if (!item.modifiers?.length) return [line];
        return [
          line,
          `   ↳ ${item.modifiers
            .map((modifier) => `${modifier.group}: ${modifier.option}`)
            .join(" · ")}`,
        ];
      }),
      ...(kitchenNote ? [`📝 Նշում: ${kitchenNote}`] : []),
      `💳 Վճարում: ${paymentMethodLabel(paymentMethod)}`,
      `💰 Ընդհանուր: ${totalPrice} ֏`,
    ].join("\n");

    const telegram = await sendTelegramMessage(
      message,
      orderStatusKeyboard(order.order_number),
    );
    if (!telegram.ok) {
      // The order is already stored, so the customer flow can continue.
      console.error("Telegram notification was not sent:", telegram.error);
    }

    return NextResponse.json(
      {
        ok: true,
        telegramSent: telegram.ok,
        orderNumber: order.order_number,
        order,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Order route failed:", error);
    return NextResponse.json(
      { error: "Սերվերի սխալ։ Փորձեք կրկին։" },
      { status: 500 },
    );
  }
}
