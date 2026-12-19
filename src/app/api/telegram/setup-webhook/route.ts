import { NextResponse } from "next/server";
import { setTelegramWebhook } from "@/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function firstHeaderValue(value: string | null) {
  return value?.split(",")[0]?.trim() ?? "";
}

function resolveOrigin(request: Request) {
  const url = new URL(request.url);
  const host =
    firstHeaderValue(request.headers.get("x-forwarded-host")) ||
    firstHeaderValue(request.headers.get("host")) ||
    url.host;
  const protocol =
    firstHeaderValue(request.headers.get("x-forwarded-proto")) ||
    url.protocol.replace(":", "");

  return `${protocol}://${host}`;
}

export async function GET(request: Request) {
  const origin = resolveOrigin(request);
  const webhookUrl = `${origin}/api/telegram/webhook`;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || undefined;

  if (!origin.startsWith("https://")) {
    return NextResponse.json(
      {
        ok: false,
        webhookUrl,
        error:
          "Telegram-ը պահանջում է հանրային HTTPS հասցե։ Բացեք այս էջը հրապարակված հասցեով (օր.՝ Vercel, ngrok կամ այլ HTTPS թունել)։",
      },
      { status: 400 },
    );
  }

  const result = await setTelegramWebhook(webhookUrl, secret);

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        webhookUrl,
        error: result.error,
      },
      { status: 502 },
    );
  }

  const hostname = new URL(webhookUrl).hostname;

  return NextResponse.json({
    ok: true,
    webhookUrl,
    hostname,
    secretTokenEnabled: Boolean(secret),
    message: "Telegram webhook-ը հաջողությամբ գրանցվեց։",
    telegram: result.data,
  });
}
