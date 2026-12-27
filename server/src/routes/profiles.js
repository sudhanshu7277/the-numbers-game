import express from "express";
import mongoose from "mongoose";
import Profile from "../models/Profile.js";
import { requireAdmin, requireUser } from "../middleware/auth.js";

const router = express.Router();
const MAX_PER_USER = 50;

/** Only these fields can be set by the client. */
function pick(body = {}) {
  const out = {};
  for (const k of ["name", "chosenName"]) if (typeof body[k] === "string") out[k] = body[k];
  if (body.dob && typeof body.dob === "object")
    out.dob = { day: Number(body.dob.day), month: Number(body.dob.month), year: Number(body.dob.year) };
  if (body.gender !== undefined) out.gender = body.gender || null;
  if (body.settings && typeof body.settings === "object")
    out.settings = { countKua: body.settings.countKua === true, countName: body.settings.countName === true };
  return out;
}

const own = (req) => ({ _id: req.params.id, userId: req.user._id });
router.param("id", (req, res, next, id) =>
  mongoose.isObjectIdOrHexString(id) ? next() : res.status(404).json({ error: "Reading not found" }));

router.get("/", requireUser, async (req, res) => {
  res.json(await Profile.find({ userId: req.user._id }).sort({ updatedAt: -1 }).lean());
});

router.get("/all", requireAdmin, async (req, res) => {
  res.json(await Profile.find().populate("userId", "email phone").sort({ createdAt: -1 }).limit(300).lean());
});

router.post("/", requireUser, async (req, res) => {
  if ((await Profile.countDocuments({ userId: req.user._id })) >= MAX_PER_USER)
    return res.status(409).json({ error: `You can save up to ${MAX_PER_USER} readings` });
  res.status(201).json(await Profile.create({ ...pick(req.body), userId: req.user._id }));
});

router.put("/:id", requireUser, async (req, res) => {
  const profile = await Profile.findOne(own(req));
  if (!profile) return res.status(404).json({ error: "Reading not found" });
  profile.set(pick(req.body));
  res.json(await profile.save());
});

router.delete("/:id", requireUser, async (req, res) => {
  const { deletedCount } = await Profile.deleteOne(own(req));
  res.status(deletedCount ? 204 : 404).end();
});

export default router;
