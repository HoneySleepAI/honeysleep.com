const express = require("express");
const basicAuth = require("express-basic-auth");
const path = require("path");

const app = express();

// ── Password gate ────────────────────────────────────────────
const username = process.env.USERNAME || "admin";
const password = process.env.PASSWORD || "honey2025";

if (!process.env.USERNAME || !process.env.PASSWORD) {
  console.warn("⚠  Using default credentials. Set USERNAME + PASSWORD env vars in Render.");
}

const users = {};
users[username] = password;

const authMiddleware = basicAuth({
  users,
  challenge: true,
  realm: "HoneySleep — Private Preview",
});

// Health check bypasses auth (Render needs this)
app.get("/health", (_req, res) => res.status(200).send("ok"));

// Apply auth to everything else
app.use((req, res, next) => {
  if (req.path === "/health") return next();
  authMiddleware(req, res, next);
});

// ── Static files ────────────────────────────────────────────
app.use(express.static(__dirname));

// ── SPA fallback ─────────────────────────────────────────────
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ── Error handler ────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("Server error:", err);
  res.status(500).send("Something went wrong.");
});

// ── Start ────────────────────────────────────────────────────
const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log(`HoneySleep running on port ${port}`);
});
