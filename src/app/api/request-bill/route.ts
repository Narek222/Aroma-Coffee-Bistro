import { NextResponse } from "next/server";
import {
  billPaymentLabel,
  normalizeBillPaymentMethod,
} from "@/lib/bill";
import { enforceRateLimit } from "@/lib/rateLimit";
import { sanitizeTableLabel } from "@/lib/table";
import { sendTelegramMessage } from "@/lib/telegram";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "request-bill", { limit: 3 });
  if (limited) return limited;

  try {
    const body = (await request.json().catch(() => null)) as {
      tableNumber?: unknown;
      paymentMethod?: unknown;
    } | null;

    const tableNumber = sanitizeTableLabel(body?.tableNumber, "");

    if (!tableNumber) {
      return NextResponse.json(
        { error: "Սեղանի համարը պարտադիր է։" },
        { status: 400 },
      );
    }

    const method = normalizeBillPaymentMethod(body?.paymentMethod);

    if (!method) {
      return NextResponse.json(
        { error: "Վճարման եղանակը սխալ է։" },
        { status: 400 },
      );
    }

    const paymentMethod = billPaymentLabel(method);

    const message = [
      `💳 ՀԱՇՎԻ ՊԱՀԱՆՋ — Սեղան #${tableNumber}`,
      `💰 Վճարման եղանակը՝ ${paymentMethod}`,
    ].join("\n");

    const telegram = await sendTelegramMessage(message);

    if (!telegram.ok) {
      return NextResponse.json(
        {
          error:
            telegram.error ?? "Հաշվի հարցումը չհաջողվեց ուղարկել։",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, paymentMethod });
  } catch (error) {
    console.error("Request bill route failed:", error);
    return NextResponse.json(
      { error: "Սերվերի սխալ։ Փորձեք կրկին։" },
      { status: 500 },
    );
  }
}
