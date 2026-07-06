const express = require("express");
const basicAuth = require("express-basic-auth");
const path = require("path");

const app = express();

// ── Password gate ────────────────────────────────────────────
// Set USERNAME + PASSWORD as environment variables in Render.
// Anyone without the credentials sees a browser auth prompt.
app.use(
  basicAuth({
    users: { [process.env.USERNAME || "admin"]: process.env.PASSWORD || "honey2025" },
    challenge: true,
    realm: "HoneySleep — Private Preview",
  })
);

// ── Static files ────────────────────────────────────────────
app.use(express.static(__dirname));

// ── SPA fallback (so /product, /about, etc. work) ────────────
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ── Start ────────────────────────────────────────────────────
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`HoneySleep running on port ${port}`));
