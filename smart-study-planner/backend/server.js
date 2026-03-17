const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const plannerRoutes = require("./routes/planner");
const aiRoutes = require("./routes/ai");
const skillsRoutes = require("./routes/skills");

const app = express();

app.use(express.json({ limit: "1mb" }));

function parseAllowedOrigins() {
  const raw = process.env.FRONTEND_ORIGINS || process.env.FRONTEND_ORIGIN;
  if (!raw) return null;
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalizeOrigin(origin) {
  try {
    const u = new URL(origin);
    const host = u.hostname;
    const isLocal =
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "[::1]";
    if (isLocal) u.hostname = "localhost";
    return u.origin;
  } catch (_e) {
    return origin;
  }
}

function isLocalHostname(hostname) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname === "[::1]";
}

function isLocalOrigin(origin) {
  try {
    const u = new URL(origin);
    return isLocalHostname(u.hostname);
  } catch (_e) {
    return false;
  }
}

const allowedOrigins = (parseAllowedOrigins() || []).map(normalizeOrigin);
const allowAnyLocalhost =
  allowedOrigins.length > 0 &&
  allowedOrigins.some((o) => {
    try {
      const u = new URL(o);
      return isLocalHostname(u.hostname);
    } catch (_e) {
      return false;
    }
  });

app.use(
  cors({
    origin(origin, cb) {
      if (!allowedOrigins.length) return cb(null, true);
      // Allow non-browser clients (no Origin header)
      if (!origin) return cb(null, true);
      // Dev convenience: if you've allowed one localhost origin, allow any localhost port.
      if (allowAnyLocalhost && isLocalOrigin(origin)) return cb(null, true);
      const norm = normalizeOrigin(origin);
      if (allowedOrigins.includes(norm)) return cb(null, true);
      return cb(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(morgan("dev"));

app.get("/", (_req, res) => {
  res.json({
    name: "SmartStudy Planner API",
    ok: true,
    health: "/health",
    endpoints: {
      auth: ["/auth/register", "/auth/login", "/auth/me"],
      skills: ["/skills"],
      planner: ["/planner"],
      ai: ["/ai/generate-plan", "/ai/recommend"],
    },
  });
});

app.get("/__meta", (_req, res) => {
  res.json({
    serverFile: __filename,
    cwd: process.cwd(),
    node: process.version,
    env: {
      port: process.env.PORT,
      frontendOrigins: process.env.FRONTEND_ORIGINS || process.env.FRONTEND_ORIGIN || null,
    },
  });
});

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/planner", plannerRoutes);
app.use("/ai", aiRoutes);
app.use("/skills", skillsRoutes);

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  res.status(status).json({ error: message, details: err.details });
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`Server file: ${__filename}`);
  console.log(`Backend listening on http://localhost:${port}`);
});
