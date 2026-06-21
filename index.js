const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const reflectRoute = require("./routes/reflect");
const sessionsRoute = require("./routes/sessions");
const insightsRoute = require("./routes/insights");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/reflect", reflectRoute);
app.use("/sessions", sessionsRoute);
app.use("/insights", insightsRoute);

app.get("/", (req, res) => {
	res.json({ status: "ok" });
});

app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));
