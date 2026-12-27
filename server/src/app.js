import express from "express";
import cors from "cors";
import { connectDB } from "./db.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import profileRoutes from "./routes/profiles.js";

// Express 4 doesn't catch rejected promises from async handlers; wrap them all once.
for (const router of [authRoutes, userRoutes, profileRoutes])
  for (const layer of router.stack)
    for (const h of layer.route?.stack ?? []) {
      const fn = h.handle;
      h.handle = (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
    }

const app = express();

const allowed = () => ["http://localhost:5173", process.env.APP_URL, process.env.CORS_ORIGIN].filter(Boolean);
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowed().includes(origin)) }));
app.use(express.json({ limit: "20kb" }));

app.get("/api", (req, res) => res.json({ ok: true, message: "The Numbers Game API" }));

app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("Database unavailable:", err.message);
    res.status(503).json({ error: "The server can’t reach its database right now" });
  }
});
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

app.use((err, req, res, next) => {
  if (err.name === "ValidationError")
    return res.status(400).json({ error: Object.values(err.errors)[0]?.message || "Check the details" });
  if (err.type?.startsWith("entity.")) return res.status(400).json({ error: "The request couldn’t be read" });
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

export default app;
