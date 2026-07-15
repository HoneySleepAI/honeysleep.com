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
  realm: "HoneySleep - Private Preview",
});

// ── Feishu config ─────────────────────────────────────────────
const FEISHU_APP_ID = process.env.FEISHU_APP_ID || "cli_aadcafe287f8dd25";
const FEISHU_APP_SECRET = process.env.FEISHU_APP_SECRET || "BOXpCOj8AddT8qNohcuXRcUg2mg8a342";
const FEISHU_BASE_ID = "MssVb7uGQapepZsoP6fcslpwnrc";
const FEISHU_TABLE_ID = "tblbe7cW641HwxYw";

let feishuToken = null;
let feishuTokenExpiry = 0;

async function getFeishuToken() {
  if (feishuToken && Date.now() < feishuTokenExpiry) return feishuToken;
  const resp = await fetch("https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ app_id: FEISHU_APP_ID, app_secret: FEISHU_APP_SECRET })
  });
  if (!resp.ok) { console.error("Feishu token HTTP", resp.status); return null; }
  const data = await resp.json();
  if (data.code !== 0) { console.error("Feishu token:", data.msg); return null; }
  feishuToken = data.tenant_access_token;
  feishuTokenExpiry = Date.now() + (data.expire - 120) * 1000;
  return feishuToken;
}

// ── Waitlist API ──────────────────────────────────────────────
app.use(express.json());

app.post("/api/waitlist", async (req, res) => {
  const { email, source } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: "Invalid email" });
  }

  const token = await getFeishuToken();
  if (!token) return res.status(500).json({ ok: false, error: "Auth failed" });

  const resp = await fetch(
    `https://open.feishu.cn/open-apis/bitable/v1/apps/${FEISHU_BASE_ID}/tables/${FEISHU_TABLE_ID}/records`,
    {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { "Email": email, "Timestamp": new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" }), "Source": source || "Unknown" } })
    }
  );

  const data = await resp.json();
  if (data.code !== 0) {
    console.error("Feishu write:", data.msg);
    return res.status(500).json({ ok: false, error: "Write failed" });
  }

  console.log(`Waitlist: ${email} (${source || "Unknown"})`);
  res.json({ ok: true });
});

// Health check bypasses auth (Render needs this)
app.get("/health", (_req, res) => res.status(200).send("ok"));

// Auth temporarily disabled
// app.use((req, res, next) => {
//   if (req.path === "/health" || req.path === "/api/waitlist") return next();
//   authMiddleware(req, res, next);
// });

// ── Static files ──────────────────────────────────────────────
app.use(express.static(__dirname));

// ── SPA fallback ──────────────────────────────────────────────
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ── Error handler ─────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("Server error:", err);
  res.status(500).json({ ok: false, error: "Internal error" });
});

// ── Start ─────────────────────────────────────────────────────
const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log(`HoneySleep running on port ${port}`);
});
