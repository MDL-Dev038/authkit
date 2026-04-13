require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const authRoutes = require("./routes/auth.routes");

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Middlewares globales ────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true, // necesario para enviar/recibir cookies
}));
app.use(express.json());
app.use(cookieParser());

// ─── Swagger Docs ────────────────────────────────────────────
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: ".swagger-ui .topbar { display: none }",
  customSiteTitle: "AuthKit API Docs",
}));

// ─── Routes ──────────────────────────────────────────────────
app.use("/auth", authRoutes);

// ─── Health check ────────────────────────────────────────────
app.get("/health", (_, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

// ─── 404 handler ─────────────────────────────────────────────
app.use((_, res) => res.status(404).json({ error: "Ruta no encontrada" }));

// ─── Error handler global ────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error("[global error]", err);
  res.status(500).json({ error: "Error interno del servidor" });
});

app.listen(PORT, () => {
  console.log(`\n🚀 AuthKit API corriendo en http://localhost:${PORT}`);
  console.log(`📚 Swagger docs en  http://localhost:${PORT}/docs\n`);
});
