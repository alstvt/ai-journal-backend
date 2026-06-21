const express = require("express");
const { supabase } = require("../config/supabase");

const router = express.Router();

router.get("/", async (req, res) => {
	const { device_id } = req.query;

	if (!device_id) {
		return res.status(400).json({ error: "device_id обязателен" });
	}

	try {
		const { data, error } = await supabase
			.from("insights")
			.select("*")
			.eq("device_id", device_id)
			.order("created_at", { ascending: false });

		if (error) throw error;
		res.json({ insights: data });
	} catch (err) {
		console.error("Ошибка получения инсайтов:", err.message);
		res.status(500).json({ error: "Не удалось получить инсайты" });
	}
});

router.post("/", async (req, res) => {
	const { device_id, content } = req.body;

	if (!device_id || !content) {
		return res.status(400).json({ error: "device_id и content обязательны" });
	}

	try {
		const { data, error } = await supabase
			.from("insights")
			.insert({ device_id, content })
			.select()
			.single();

		if (error) throw error;
		res.json({ insight: data });
	} catch (err) {
		console.error("Ошибка сохранения инсайта:", err.message);
		res.status(500).json({ error: "Не удалось сохранить инсайт" });
	}
});

router.delete("/:id", async (req, res) => {
	const { id } = req.params;

	try {
		const { error } = await supabase.from("insights").delete().eq("id", id);

		if (error) throw error;
		res.json({ success: true });
	} catch (err) {
		console.error("Ошибка удаления инсайта:", err.message);
		res.status(500).json({ error: "Не удалось удалить инсайт" });
	}
});

module.exports = router;
