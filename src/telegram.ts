const TELEGRAM_API = `https://api.telegram.org/bot${process.env.BOT_TOKEN}`;

export async function sendTelegram(chatId: string, message: string): Promise<void> {
  try {
    const res = await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });
    if (!res.ok) {
      const err = await res.text();
      console.error("Telegram error:", err);
    }
  } catch (e) {
    console.error("Failed to send Telegram message:", e);
  }
}
