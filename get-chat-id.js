export default async function handler(req, res) {
  const setupKey = process.env.CHAT_ID_SETUP_KEY;
  if (!setupKey || req.query.key !== setupKey) return res.status(403).json({ error: "Нет доступа." });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return res.status(500).json({ error: "Сначала добавьте TELEGRAM_BOT_TOKEN в настройках Vercel." });
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/getUpdates`);
    const data = await r.json();
    if (!data.ok) return res.status(502).json({ error: "Telegram API вернул ошибку. Убедитесь, что бот не использует webhook." });
    const updates = data.result || [];
    const chats = [...new Map(updates.map(u => {
      const m = u.message || u.edited_message;
      return m && m.chat ? [String(m.chat.id), { chat_id: m.chat.id, type: m.chat.type, first_name: m.chat.first_name || "" }] : null;
    }).filter(Boolean)).values()];
    return res.status(200).json({ instruction: "Найдите свой личный чат с ботом и скопируйте chat_id в TELEGRAM_CHAT_ID в Vercel. После настройки удалите api/get-chat-id.js из GitHub.", chats });
  } catch { return res.status(500).json({ error: "Не удалось получить обновления Telegram." }); }
}