const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const reflectRoute = require("./routes/reflect");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/reflect", reflectRoute);

app.get("/", (req, res) => {
	res.json({ status: "ok" });
});

app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));
