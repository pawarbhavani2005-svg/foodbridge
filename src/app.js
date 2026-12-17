const cors = require("cors");
const express = require("express");
const authRoutes = require("./routes/authRoutes");
const donationRoutes = require("./routes/donationRoutes");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "foodbridge-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/donations", donationRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body must contain valid JSON" });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: "Request data is invalid" });
  }
  console.error(error);
  return res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
