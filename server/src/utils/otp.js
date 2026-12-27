import crypto from "crypto";

export const genCode = () => String(crypto.randomInt(100000, 1000000));
export const hash = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
export const isExpired = (d) => !d || new Date(d) < new Date();
