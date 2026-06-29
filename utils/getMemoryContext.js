const { supabase } = require("../config/supabase");

const getMemoryContext = async (deviceId, currentSessionId) => {
	try {
		let query = supabase
			.from("sessions")
			.select("id, title, messages, created_at")
			.eq("device_id", deviceId)
			.order("created_at", { ascending: false })
			.limit(5);

		if (currentSessionId) {
			query = query.neq("id", currentSessionId);
		}

		const { data, error } = await query;
		if (error || !data || data.length === 0) return "";

		const lines = data
			.filter((s) => s.messages && s.messages.length > 0)
			.map((s) => {
				const title = s.title || "Без названия";
				const firstUserMsg = s.messages.find((m) => m.role === "user");
				const preview = firstUserMsg ? firstUserMsg.content.slice(0, 120) : "";
				const date = new Date(s.created_at).toLocaleDateString("ru-RU", {
					day: "numeric",
					month: "long",
				});
				return `— ${date}: «${title}»${preview ? ` (начало: "${preview}")` : ""}`;
			});

		if (lines.length === 0) return "";

		return `\nКОНТЕКСТ ПРОШЛЫХ РАЗГОВОРОВ С ЭТИМ ЧЕЛОВЕКОМ:
${lines.join("\n")}

Используй этот контекст чтобы давать персонализированные ответы. Можешь напрямую ссылаться на прошлые темы — например "ты недавно говорил о конфликте с девушкой" или "мы обсуждали поиск дополнительного дохода". Это поможет человеку почувствовать что его помнят.\n`;
	} catch {
		return "";
	}
};

module.exports = { getMemoryContext };
