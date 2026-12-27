import express from "express";
import crypto from "crypto";
import validator from "validator";
import nodemailer from "nodemailer";
import twilioPkg from "twilio";
import User from "../models/User.js";
import { issueToken } from "../middleware/auth.js";
import { genCode, hash, isExpired } from "../utils/otp.js";

const router = express.Router();
const appUrl = () => process.env.APP_URL || "http://localhost:5173";
const minutes = (n) => new Date(Date.now() + n * 60 * 1000);

// Created on first use, so environment variables are already loaded.
let mailer;
const getMailer = () => {
  if (mailer === undefined) {
    mailer = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
      ? nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        })
      : null;
  }
  return mailer;
};
let sms;
const getSms = () => {
  if (sms === undefined) {
    sms = process.env.TWILIO_SID && process.env.TWILIO_AUTH && process.env.TWILIO_FROM
      ? twilioPkg(process.env.TWILIO_SID, process.env.TWILIO_AUTH)
      : null;
  }
  return sms;
};

/** Accepts only a plain email or phone string, so query objects can't be injected. */
function parseIdentifier(raw) {
  if (typeof raw !== "string") return null;
  const s = raw.trim();
  if (validator.isEmail(s)) return { email: s.toLowerCase() };
  const phone = s.replace(/[\s().-]/g, "");
  if (/^\+\d{8,15}$/.test(phone)) return { phone };
  return null;
}

async function deliver(who, { subject, text }) {
  if (who.email && getMailer()) {
    await getMailer().sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: who.email, subject, text });
  } else if (who.phone && getSms()) {
    await getSms().messages.create({ from: process.env.TWILIO_FROM, to: who.phone, body: text });
  } else if (process.env.NODE_ENV === "development") {
    console.log(`[dev sign-in] ${who.email || who.phone}: ${text}`);
  } else {
    return false;
  }
  return true;
}

router.post("/request-otp", async (req, res) => {
  const who = parseIdentifier(req.body?.identifier);
  if (!who) return res.status(400).json({ error: "Enter an email address, or a phone number starting with + and the country code" });

  let user = await User.findOne(who).select("+otpSentAt");
  if (user?.otpSentAt && Date.now() - user.otpSentAt.getTime() < 45_000)
    return res.status(429).json({ error: "A code was just sent. Wait a minute before asking for another" });
  user ??= new User(who);

  const magic = !!who.email && req.body.magic === true;
  let text;
  if (magic) {
    const raw = crypto.randomBytes(32).toString("hex");
    user.magicTokenHash = hash(raw);
    user.magicExpires = minutes(15);
    text = `Sign in to The Numbers Game: ${appUrl()}/api/auth/magic?token=${raw}\nThis link works for 15 minutes.`;
  } else {
    const code = genCode();
    user.otpCodeHash = hash(code);
    user.otpExpires = minutes(10);
    user.otpAttempts = 0;
    text = `Your Numbers Game code is ${code}. It works for 10 minutes.`;
  }
  user.otpSentAt = new Date();

  if (!(await deliver(who, { subject: "Your sign-in code", text })))
    return res.status(503).json({ error: `Sign-in by ${who.email ? "email" : "text message"} isn’t set up on this server yet` });
  await user.save();
  res.json({ ok: true, method: magic ? "magic" : "code" });
});

router.post("/verify-otp", async (req, res) => {
  const who = parseIdentifier(req.body?.identifier);
  const code = String(req.body?.code ?? "").trim();
  if (!who || !/^\d{6}$/.test(code)) return res.status(400).json({ error: "Enter the six-digit code" });

  // Count the attempt before comparing, in one step, so parallel guesses can't slip past the limit.
  const user = await User.findOneAndUpdate(
    { ...who, otpExpires: { $gt: new Date() }, otpAttempts: { $lt: 5 } },
    { $inc: { otpAttempts: 1 } },
    { new: true }
  ).select("+otpCodeHash");
  if (!user) return res.status(400).json({ error: "That code has expired. Ask for a new one" });
  if (!user.otpCodeHash || user.otpCodeHash !== hash(code)) return res.status(400).json({ error: "That code isn’t right" });

  await User.updateOne({ _id: user._id }, {
    $unset: { otpCodeHash: 1, otpExpires: 1, otpSentAt: 1 }, $set: { otpAttempts: 0, lastLoginAt: new Date() },
  });
  res.json({ token: issueToken(user) });
});

router.get("/magic", async (req, res) => {
  const { token } = req.query;
  const user = typeof token === "string" && token
    ? await User.findOne({ magicTokenHash: hash(token) }).select("+magicTokenHash +magicExpires") : null;
  if (!user || isExpired(user.magicExpires)) return res.status(400).send("This link has expired. Ask for a new one.");
  user.magicTokenHash = undefined;
  user.magicExpires = undefined;
  user.otpSentAt = undefined;
  user.lastLoginAt = new Date();
  await user.save();
  // In the hash, the token never reaches server logs or the Referer header.
  res.redirect(`${appUrl()}/#token=${issueToken(user)}`);
});

export default router;
