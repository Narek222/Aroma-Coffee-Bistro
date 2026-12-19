import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rateLimit";
import { sanitizeTableLabel } from "@/lib/table";
import { sendTelegramMessage } from "@/lib/telegram";
import { sanitizeText } from "@/lib/validation";

export const runtime = "nodejs";

function parseRating(value: unknown) {
  const rating =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : NaN;

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;
  return rating;
}

/**
 * The tracker sends the order number as a number, while other clients may send
 * a string. Both are accepted; a missing/blank value simply means the alert
 * falls back to the table label.
 */
function parseOrderNumber(value: unknown) {
  if (value === undefined || value === null) return undefined;

  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0
      ? String(Math.trunc(value)).slice(0, 40)
      : undefined;
  }

  return sanitizeText(value, 40) || undefined;
}

const UNSPECIFIED_TABLE = "Չնշված";

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "feedback", { limit: 3 });
  if (limited) return limited;

  try {
    const parsed = (await request.json().catch(() => undefined)) as unknown;

    if (
      parsed === null ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      return NextResponse.json(
        { error: "Հարցման տվյալները սխալ ձևաչափով են։" },
        { status: 400 },
      );
    }

    const body = parsed as Record<string, unknown>;

    const tableNumber = sanitizeTableLabel(
      body.tableNumber,
      UNSPECIFIED_TABLE,
    );
    const orderNumber = parseOrderNumber(body.orderNumber);
    const rating = parseRating(body.rating);
    const comment =
      typeof body.comment === "string" ? sanitizeText(body.comment, 500) : "";

    if (rating === null) {
      return NextResponse.json(
        {
          error:
            "Գնահատականը պարտադիր է և պետք է լինի 1-ից 5 ամբողջ թիվ։",
        },
        { status: 400 },
      );
    }

    const lowRating = rating <= 3;

    const message = lowRating
      ? [
          `🚨 ՈՒՇԱԴՐՈՒԹՅՈՒՆ՝ ՑԱԾՐ ԳՆԱՀԱՏԱԿԱՆ (${rating}/5 ⭐)`,
          // Without an order reference, the alert still identifies the table
          // so staff can find the guest: "Սեղան #4".
          orderNumber
            ? `🪑 Սեղան: #${tableNumber} (Պատվեր #${orderNumber})`
            : `🪑 Սեղան #${tableNumber}`,
          `💬 Մեկնաբանություն: ${comment || "Նշված չէ"}`,
          "⚡ Խնդրում ենք շտապ մոտենալ սեղանին՝ հարցը տեղում լուծելու համար։",
        ].join("\n")
      : [
          `🌟 ՆՈՐ ԴՐԱԿԱՆ ԳՆԱՀԱՏԱԿԱՆ (${rating}/5 ⭐) — Սեղան #${tableNumber}`,
          `💬 ${comment || "Առանց մեկնաբանության"}`,
        ].join("\n");

    const telegram = await sendTelegramMessage(message);

    if (!telegram.ok) {
      return NextResponse.json(
        {
          error:
            telegram.error ?? "Գնահատականը չհաջողվեց ուղարկել։ Փորձեք կրկին։",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, urgent: lowRating });
  } catch (error) {
    console.error("Feedback route failed:", error);
    return NextResponse.json(
      { error: "Սերվերի սխալ։ Փորձեք կրկին։" },
      { status: 500 },
    );
  }
}
