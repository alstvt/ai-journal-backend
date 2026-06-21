const express = require("express");
const { supabase } = require("../config/supabase");

const router = express.Router();

// Получить все сессии конкретного устройства
router.get("/", async (req, res) => {
	const { device_id } = req.query;

	if (!device_id) {
		return res.status(400).json({ error: "device_id обязателен" });
	}

	try {
		const { data, error } = await supabase
			.from("sessions")
			.select("*")
			.eq("device_id", device_id)
			.order("updated_at", { ascending: false });

		if (error) throw error;
		res.json({ sessions: data });
	} catch (err) {
		console.error("Ошибка получения сессий:", err.message);
		res.status(500).json({ error: "Не удалось получить сессии" });
	}
});

// Создать новую сессию
router.post("/", async (req, res) => {
	const { device_id, style, messages } = req.body;

	if (!device_id) {
		return res.status(400).json({ error: "device_id обязателен" });
	}

	try {
		const { data, error } = await supabase
			.from("sessions")
			.insert({ device_id, style: style || "friend", messages: messages || [] })
			.select()
			.single();

		if (error) throw error;
		res.json({ session: data });
	} catch (err) {
		console.error("Ошибка создания сессии:", err.message);
		res.status(500).json({ error: "Не удалось создать сессию" });
	}
});

// Обновить существующую сессию (добавить новые сообщения)
router.patch("/:id", async (req, res) => {
	const { id } = req.params;
	const { messages } = req.body;

	try {
		const { data, error } = await supabase
			.from("sessions")
			.update({ messages, updated_at: new Date().toISOString() })
			.eq("id", id)
			.select()
			.single();

		if (error) throw error;
		res.json({ session: data });
	} catch (err) {
		console.error("Ошибка обновления сессии:", err.message);
		res.status(500).json({ error: "Не удалось обновить сессию" });
	}
});

// Удалить сессию
router.delete("/:id", async (req, res) => {
	const { id } = req.params;

	try {
		const { error } = await supabase.from("sessions").delete().eq("id", id);

		if (error) throw error;
		res.json({ success: true });
	} catch (err) {
		console.error("Ошибка удаления сессии:", err.message);
		res.status(500).json({ error: "Не удалось удалить сессию" });
	}
});

const { generateTitle } = require("../utils/generateTitle");

// Сгенерировать и сохранить заголовок для сессии
router.post("/:id/title", async (req, res) => {
	const { id } = req.params;
	const { messages } = req.body;

	if (!messages || messages.length === 0) {
		return res.status(400).json({ error: "messages обязателен" });
	}

	try {
		const title = await generateTitle(messages);

		const { data, error } = await supabase
			.from("sessions")
			.update({ title })
			.eq("id", id)
			.select()
			.single();

		if (error) throw error;
		res.json({ session: data });
	} catch (err) {
		console.error("Ошибка генерации заголовка:", err.message);
		res.status(500).json({ error: "Не удалось сгенерировать заголовок" });
	}
});

module.exports = router;
