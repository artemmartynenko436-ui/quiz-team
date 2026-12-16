export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return res.status(500).json({ error: "Telegram ещё не настроен. Владелец сайта должен добавить переменные окружения." });

  const { name, age, location, clan, time, about, reason, ready, discord } = req.body || {};
  const fields = [name, age, location, clan, time, about, reason, ready, discord];
  if (fields.some(v => typeof v !== "string" || !v.trim()) || String(name).length > 150 || String(about).length > 3000 || String(reason).length > 3000) {
    return res.status(400).json({ error: "Проверьте, что все поля заполнены корректно." });
  }
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const message = [
    "❄️ <b>НОВОЕ ЗАЯВЛЕНИЕ — QUIZ TEAM</b>",
    "",
    `👤 <b>Имя:</b> ${esc(name)}`,
    `🎂 <b>Возраст:</b> ${esc(age)}`,
    `📍 <b>Место проживания:</b> ${esc(location)}`,
    `⚔️ <b>В клане:</b> ${esc(clan)}`,
    `⏳ <b>Время на сервере:</b> ${esc(time)}`,
    "",
    `📝 <b>О себе:</b>\n${esc(about)}`,
    "",
    `👑 <b>Почему хочет стать канцлером:</b>\n${esc(reason)}`,
    "",
    `❄️ <b>Готов стать канцлером:</b> ${esc(ready)}`
 `🎮 <b>Discord:</b> ${esc(discord)}`
  ].join("\n");

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: "HTML" })
    });
    const result = await tg.json();
    if (!tg.ok || !result.ok) return res.status(502).json({ error: "Telegram не принял сообщение. Проверьте настройки бота." });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ error: "Ошибка соединения с Telegram." });
  }
}
