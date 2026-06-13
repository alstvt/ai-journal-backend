const express = require("express");
const { SYSTEM_PROMPT } = require("../config/prompt");

const router = express.Router();

router.post("/", async (req, res) => {
	const { messages } = req.body;

	if (!messages || !Array.isArray(messages)) {
		return res
			.status(400)
			.json({ error: "messages обязателен и должен быть массивом" });
	}

	try {
		const response = await fetch(
			"https://api.groq.com/openai/v1/chat/completions",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
				},
				body: JSON.stringify({
					model: "llama-3.3-70b-versatile",
					messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
				}),
			},
		);

		if (!response.ok) {
			throw new Error(`Groq API error: ${response.status}`);
		}

		const data = await response.json();
		res.json({ reply: data.choices[0].message.content });
	} catch (err) {
		console.error("Ошибка при запросе к Groq:", err.message);
		res.status(500).json({ error: "Не удалось получить ответ от AI" });
	}
});

module.exports = router;
