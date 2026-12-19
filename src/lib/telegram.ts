export interface TelegramResult {
  ok: boolean;
  error?: string;
  data?: unknown;
}

export interface TelegramInlineButton {
  text: string;
  callback_data: string;
}

export interface TelegramInlineKeyboardMarkup {
  inline_keyboard: TelegramInlineButton[][];
}

interface TelegramApiResponse<T = unknown> {
  ok: boolean;
  result?: T;
  description?: string;
}

function telegramToken() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();

  if (!token || token.includes("your-telegram-bot-token")) {
    return {
      token: null,
      error:
        "Telegram-ը կարգավորված չէ։ Լրացրեք TELEGRAM_BOT_TOKEN արժեքը .env.local ֆայլում։",
    } as const;
  }

  return { token } as const;
}

function telegramChatId() {
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!chatId || chatId.includes("your-telegram-chat-id")) {
    return {
      chatId: null,
      error:
        "Telegram-ը կարգավորված չէ։ Լրացրեք TELEGRAM_CHAT_ID արժեքը .env.local ֆայլում։",
    } as const;
  }

  return { chatId } as const;
}

async function telegramApi<T = unknown>(
  method: string,
  payload: Record<string, unknown>,
): Promise<TelegramResult & { data?: T }> {
  const { token, error } = telegramToken();
  if (!token) return { ok: false, error };

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/${method}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        cache: "no-store",
      },
    );

    const body = (await response
      .json()
      .catch(() => null)) as TelegramApiResponse<T> | null;

    if (!response.ok || !body?.ok) {
      const description =
        body?.description ?? `Telegram API-ն պատասխանեց ${response.status}։`;
      console.error(`Telegram ${method} failed:`, response.status, description);
      return { ok: false, error: description };
    }

    return { ok: true, data: body.result };
  } catch (requestError) {
    console.error(`Telegram ${method} request failed:`, requestError);
    return { ok: false, error: "Telegram-ին միանալ չհաջողվեց։" };
  }
}

export async function sendTelegramMessage(
  text: string,
  replyMarkup?: TelegramInlineKeyboardMarkup,
): Promise<TelegramResult> {
  const { chatId, error } = telegramChatId();
  if (!chatId) return { ok: false, error };

  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
  };

  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }

  return telegramApi("sendMessage", payload);
}

export async function answerTelegramCallbackQuery(
  callbackQueryId: string,
  text?: string,
  showAlert = false,
): Promise<TelegramResult> {
  const payload: Record<string, unknown> = {
    callback_query_id: callbackQueryId,
  };

  if (text) payload.text = text;
  if (showAlert) payload.show_alert = true;

  return telegramApi("answerCallbackQuery", payload);
}

export async function editTelegramMessageText(
  chatId: string | number,
  messageId: number,
  text: string,
  replyMarkup?: TelegramInlineKeyboardMarkup,
): Promise<TelegramResult> {
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    message_id: messageId,
    text,
    disable_web_page_preview: true,
  };

  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }

  return telegramApi("editMessageText", payload);
}

export async function setTelegramWebhook(
  url: string,
  secretToken?: string,
): Promise<TelegramResult> {
  const payload: Record<string, unknown> = {
    url,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: false,
  };

  if (secretToken) {
    payload.secret_token = secretToken;
  }

  return telegramApi("setWebhook", payload);
}
