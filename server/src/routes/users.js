import express from "express";
import User from "../models/User.js";
import Profile from "../models/Profile.js";
import { requireAdmin, requireUser } from "../middleware/auth.js";

const router = express.Router();
const view = (u) => ({ id: u._id, email: u.email, phone: u.phone, role: u.role, createdAt: u.createdAt, lastLoginAt: u.lastLoginAt });

router.get("/me", requireUser, (req, res) => res.json(view(req.user)));

// Deletes the account and every saved reading in it.
router.delete("/me", requireUser, async (req, res) => {
  await Profile.deleteMany({ userId: req.user._id });
  await User.deleteOne({ _id: req.user._id });
  res.status(204).end();
});

router.get("/", requireAdmin, async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(200);
  res.json(users.map(view));
});

export default router;
