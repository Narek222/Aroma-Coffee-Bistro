import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import {
  answerTelegramCallbackQuery,
  editTelegramMessageText,
  type TelegramInlineKeyboardMarkup,
} from "@/lib/telegram";
import { isUuid } from "@/lib/validation";

export const runtime = "nodejs";

const CALLBACK_PREFIX = "status";
const STATUS_LINE_PREFIX = "📌 Կարգավիճակ՝";
const MAX_CALLBACK_DATA_LENGTH = 120;

const VALID_DB_STATUSES = new Set(["Պատրաստվում է", "Մատուցված է"]);

interface TelegramMessage {
  message_id: number;
  chat: { id: number | string };
  text?: string;
}

interface TelegramCallbackQuery {
  id: string;
  data?: string;
  message?: TelegramMessage;
}

interface TelegramUpdate {
  update_id?: number;
  callback_query?: TelegramCallbackQuery;
}

type OrderRef = { orderNumber: number } | { orderId: string };

function withStatusLine(text: string, status: string) {
  const base = text
    .split("\n")
    .filter((line) => !line.trimStart().startsWith(STATUS_LINE_PREFIX))
    .join("\n")
    .trimEnd();

  return base
    ? `${base}\n\n${STATUS_LINE_PREFIX} ${status}`
    : `${STATUS_LINE_PREFIX} ${status}`;
}

/**
 * Buttons use the short order_number to stay within Telegram's 64-byte
 * callback_data limit. Full UUIDs are also accepted, but every other value is
 * rejected so an attacker cannot probe arbitrary Supabase ids.
 */
function parseOrderRef(value: string): OrderRef | null {
  if (/^[1-9]\d{0,9}$/.test(value)) {
    const orderNumber = Number(value);
    return Number.isSafeInteger(orderNumber) ? { orderNumber } : null;
  }

  if (isUuid(value)) {
    return { orderId: value.toLowerCase() };
  }

  return null;
}

function isValidTelegramMessage(value: unknown): value is TelegramMessage {
  if (!value || typeof value !== "object") return false;

  const message = value as Record<string, unknown>;
  if (
    typeof message.message_id !== "number" ||
    !Number.isSafeInteger(message.message_id) ||
    message.message_id <= 0
  ) {
    return false;
  }

  const chat = message.chat;
  if (!chat || typeof chat !== "object") return false;

  const chatId = (chat as Record<string, unknown>).id;
  return (
    (typeof chatId === "number" && Number.isFinite(chatId)) ||
    (typeof chatId === "string" && chatId.trim().length > 0)
  );
}

export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (
    secret &&
    request.headers.get("x-telegram-bot-api-secret-token") !== secret
  ) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const update = (await request.json().catch(() => null)) as TelegramUpdate | null;
  const callback = update?.callback_query;

  if (!callback) {
    // Ignore regular messages and other Telegram update kinds.
    return NextResponse.json({ ok: true, ignored: true });
  }

  const callbackId =
    typeof callback.id === "string" ? callback.id.trim() : "";
  const callbackData =
    typeof callback.data === "string" ? callback.data : "";

  if (
    !callbackId ||
    !callbackData ||
    callbackData.length > MAX_CALLBACK_DATA_LENGTH
  ) {
    if (callbackId) {
      await answerTelegramCallbackQuery(
        callbackId,
        "Չճանաչված գործողություն։",
        true,
      );
    }
    return NextResponse.json(
      { ok: false, error: "Invalid callback query" },
      { status: 400 },
    );
  }

  const parts = callbackData.split(":");
  if (parts.length !== 3 || parts[0] !== CALLBACK_PREFIX) {
    await answerTelegramCallbackQuery(
      callbackId,
      "Չճանաչված գործողություն։",
      true,
    );
    return NextResponse.json(
      { ok: false, error: "Invalid callback data" },
      { status: 400 },
    );
  }

  const orderRef = parts[1]?.trim() ?? "";
  const status = parts[2]?.trim() ?? "";

  if (!VALID_DB_STATUSES.has(status)) {
    await answerTelegramCallbackQuery(
      callbackId,
      "Կարգավիճակի տվյալները սխալ են։",
      true,
    );
    return NextResponse.json(
      { ok: false, error: "Invalid status" },
      { status: 400 },
    );
  }

  const parsedRef = parseOrderRef(orderRef);
  if (!parsedRef) {
    await answerTelegramCallbackQuery(
      callbackId,
      "Պատվերի նույնացուցիչը սխալ է։",
      true,
    );
    return NextResponse.json(
      { ok: false, error: "Invalid order reference" },
      { status: 400 },
    );
  }

  if (!supabase) {
    await answerTelegramCallbackQuery(
      callbackId,
      "Supabase-ը կարգավորված չէ։",
      true,
    );
    return NextResponse.json(
      { ok: false, error: "Supabase is not configured" },
      { status: 503 },
    );
  }

  const baseUpdate = supabase.from("orders").update({ status });
  const filteredUpdate =
    "orderNumber" in parsedRef
      ? baseUpdate.eq("order_number", parsedRef.orderNumber)
      : baseUpdate.eq("id", parsedRef.orderId);

  const { data: order, error } = await filteredUpdate
    .select("id, status, order_number, table_number")
    .maybeSingle();

  if (error || !order) {
    console.error("Telegram webhook status update failed:", error);
    await answerTelegramCallbackQuery(
      callbackId,
      "Կարգավիճակը չհաջողվեց փոխել։",
      true,
    );
    return NextResponse.json(
      {
        ok: false,
        error: error?.message ?? "Order was not found",
      },
      { status: 500 },
    );
  }

  await answerTelegramCallbackQuery(callbackId, `Կարգավիճակը՝ ${status}`);

  let messageUpdated = false;
  const message = isValidTelegramMessage(callback.message)
    ? callback.message
    : undefined;

  if (message) {
    const replyMarkup: TelegramInlineKeyboardMarkup | undefined =
      status === "Մատուցված է" ? { inline_keyboard: [] } : undefined;

    const messageText =
      typeof message.text === "string" ? message.text : "";

    const editResult = await editTelegramMessageText(
      message.chat.id,
      message.message_id,
      withStatusLine(messageText, status),
      replyMarkup,
    );

    messageUpdated = editResult.ok;
    if (!editResult.ok) {
      console.error("Telegram editMessageText failed:", editResult.error);
    }
  }

  return NextResponse.json({
    ok: true,
    orderId: order.id,
    orderNumber: order.order_number,
    status,
    messageUpdated,
  });
}
