import mongoose from "mongoose";

// An account: how someone signs in. Birth details live in Profile, because one
// account can hold readings for several people.
const UserSchema = new mongoose.Schema(
  {
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },

    otpCodeHash: { type: String, select: false },
    otpExpires: { type: Date, select: false },
    otpAttempts: { type: Number, default: 0, select: false },
    otpSentAt: { type: Date, select: false },
    magicTokenHash: { type: String, select: false },
    magicExpires: { type: Date, select: false },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 });
UserSchema.index({ phone: 1 });
UserSchema.index({ magicTokenHash: 1 }, { sparse: true });

export default mongoose.model("User", UserSchema);
