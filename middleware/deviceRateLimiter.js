// Простой rate limiter в памяти процесса, ключ — device_id.
// Подходит для одного инстанса сервера (наш случай на Railway).

const requestLog = new Map(); // device_id -> [timestamps]

const WINDOW_MS = 60 * 60 * 1000; // окно — 1 час
const MAX_REQUESTS = 40; // с запасом для обычного использования дневника, но блокирует скрипт-спам

const cleanupOldEntries = (timestamps, now) => {
	return timestamps.filter((ts) => now - ts < WINDOW_MS);
};

const deviceRateLimiter = (req, res, next) => {
	const deviceId = req.body.device_id;

	if (!deviceId) {
		return res.status(400).json({ error: "device_id обязателен" });
	}

	const now = Date.now();
	const timestamps = requestLog.get(deviceId) || [];
	const recent = cleanupOldEntries(timestamps, now);

	if (recent.length >= MAX_REQUESTS) {
		return res.status(429).json({
			error: "Слишком много сообщений за последний час. Попробуй чуть позже.",
		});
	}

	recent.push(now);
	requestLog.set(deviceId, recent);
	next();
};

// Периодическая очистка, чтобы Map не рос бесконечно для давно неактивных устройств
setInterval(
	() => {
		const now = Date.now();
		for (const [deviceId, timestamps] of requestLog.entries()) {
			const recent = cleanupOldEntries(timestamps, now);
			if (recent.length === 0) {
				requestLog.delete(deviceId);
			} else {
				requestLog.set(deviceId, recent);
			}
		}
	},
	10 * 60 * 1000,
); // каждые 10 минут

module.exports = { deviceRateLimiter };
