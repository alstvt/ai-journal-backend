const express = require("express");
const { getPrompt } = require("../config/prompt");
const { deviceRateLimiter } = require("../middleware/deviceRateLimiter");
const { getMemoryContext } = require("../utils/getMemoryContext");

const router = express.Router();

const callGroq = async (messages) => {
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
				temperature: 0.7,
				messages,
			}),
		},
	);

	if (!response.ok) {
		throw new Error(`Groq API error: ${response.status}`);
	}

	const data = await response.json();
	return data.choices[0].message.content;
};

const hasForeignText = (text) => {
	const cleaned = text.replace(/AI Journal/gi, "");
	const allowedPattern = /[а-яА-ЯёЁ0-9\s.,!?;:()«»\-—…"']/g;
	const withoutAllowed = cleaned.replace(allowedPattern, "");
	return withoutAllowed.length > 2;
};

router.post("/", deviceRateLimiter, async (req, res) => {
	const { messages, style, session_id } = req.body;

	if (!messages || !Array.isArray(messages)) {
		return res
			.status(400)
			.json({ error: "messages обязателен и должен быть массивом" });
	}

	try {
		const memoryContext = await getMemoryContext(
			req.body.device_id,
			session_id,
		);
		console.log(
			"device_id:",
			req.body.device_id,
			"| memory длина:",
			memoryContext.length,
		);
		console.log("context:", memoryContext);

		const systemPrompt = getPrompt(style) + memoryContext;
		const baseMessages = [
			{ role: "system", content: systemPrompt },
			...messages,
		];

		let reply = await callGroq(baseMessages);
		let attempts = 0;

		while (hasForeignText(reply) && attempts < 2) {
			const retryMessages = [
				...baseMessages,
				{ role: "assistant", content: reply },
				{
					role: "user",
					content: `В твоём ответе есть слова или символы не на русском языке. Перепиши ответ полностью на русском языке, сохранив смысл, тон и длину. Не добавляй пояснений — только сам переписанный ответ.`,
				},
			];
			reply = await callGroq(retryMessages);
			attempts++;
		}

		res.json({ reply });
	} catch (err) {
		console.error("Ошибка при запросе к Groq:", err.message);
		res.status(500).json({ error: "Не удалось получить ответ от AI" });
	}
});

module.exports = router;
