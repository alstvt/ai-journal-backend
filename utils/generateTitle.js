const generateTitle = async (messages) => {
	const userMessages = messages
		.filter((m) => m.role === "user")
		.map((m) => m.content)
		.join("\n")
		.slice(0, 1000);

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
				temperature: 0.3,
				max_tokens: 20,
				messages: [
					{
						role: "system",
						content: `Ты создаёшь короткий заголовок для дневниковой записи на основе того, о чём писал человек. Заголовок должен быть 3-5 слов, отражать главную тему, без кавычек и точки в конце. Пиши только заголовок, ничего больше. Примеры хороших заголовков: "Усталость от работы", "Разговор с другом", "Тревога перед переездом", "Конфликт с начальником".`,
					},
					{
						role: "user",
						content: userMessages,
					},
				],
			}),
		},
	);

	if (!response.ok) {
		throw new Error(`Groq API error: ${response.status}`);
	}

	const data = await response.json();
	return data.choices[0].message.content.trim().replace(/^["']|["']$/g, "");
};

module.exports = { generateTitle };
