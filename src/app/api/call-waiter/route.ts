import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rateLimit";
import { sanitizeTableLabel } from "@/lib/table";
import { sendTelegramMessage } from "@/lib/telegram";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "call-waiter", { limit: 3 });
  if (limited) return limited;

  try {
    const body = (await request.json().catch(() => null)) as {
      tableNumber?: unknown;
    } | null;

    const tableNumber = sanitizeTableLabel(body?.tableNumber, "");

    if (!tableNumber) {
      return NextResponse.json(
        { error: "Սեղանի համարը պարտադիր է։" },
        { status: 400 },
      );
    }

    const telegram = await sendTelegramMessage(
      `🙋‍♂️ ԿԱՆՉՈՒՄ ԵՆ ՄԱՏՈՒՑՈՂԻՆ — Սեղան #${tableNumber}`,
    );

    if (!telegram.ok) {
      return NextResponse.json(
        {
          error:
            telegram.error ??
            "Մատուցողին կանչը չհաջողվեց ուղարկել։",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Call waiter route failed:", error);
    return NextResponse.json(
      { error: "Սերվերի սխալ։ Փորձեք կրկին։" },
      { status: 500 },
    );
  }
}
