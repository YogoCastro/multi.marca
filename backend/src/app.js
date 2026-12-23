const express = require("express");
const cors = require("cors");
const path = require("path");

const pool = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const userRoutes = require("./routes/userRoutes");
const contactRoutes = require("./routes/contactRoutes");

const app = express();

app.disable("x-powered-by");

app.use(
  cors({
    origin: "http://127.0.0.1:5500",
  }),
);

app.use(express.json());

app.use("/uploads", express.static("uploads"));

if (process.env.VERCEL === "1") {
  app.use(express.static(path.resolve(__dirname, "../../public")));
}

app.get("/", (req, res) => {
  if (process.env.VERCEL === "1") {
    return res.redirect("/index.html");
  }

  res.json({
    message: "API Multicheiros funcionando!",
  });
});

app.get("/api/test/database", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS connected");

    res.json({
      messagem: "Conexão com o MySQL funcionando YC é o cara!",
      database: rows[0].connected === 1,
    });
  } catch (error) {
    console.error("Erro ao conectar ao MySQL:", error);

    res.status(500).json({
      message: "Erro ao conectar ao MySQL",
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api/contact", contactRoutes);

module.exports = app;
