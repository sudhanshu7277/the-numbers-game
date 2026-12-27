import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const issueToken = (user) =>
  jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, { expiresIn: "7d" });

/** Loads the signed-in user. The role is read from the database, not from the token. */
export async function requireUser(req, res, next) {
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer /, "");
    const { sub } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    req.user = await User.findById(sub);
  } catch { /* handled below */ }
  if (!req.user) return res.status(401).json({ error: "Please sign in" });
  next();
}

export const requireAdmin = [
  requireUser,
  (req, res, next) => (req.user.role === "admin" ? next() : res.status(403).json({ error: "Admins only" })),
];
