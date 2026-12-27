import mongoose from "mongoose";
import { isFuture, isValidDate } from "../../../shared/loshu.js";
import { computeNumbers } from "../utils/reading.js";

const digit = { type: Number, min: 1, max: 9 };

const ProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },

    // What the person typed
    name: { type: String, required: true, trim: true, maxlength: 60 },
    // The respelling they decided to keep, if any
    chosenName: { type: String, trim: true, maxlength: 60, default: "" },
    // Calendar parts, not a Date: a birthday must not shift with the time zone
    dob: {
      day: { type: Number, required: true },
      month: { type: Number, required: true },
      year: { type: Number, required: true },
    },
    // Only used for the Kua formula
    gender: { type: String, enum: ["female", "male", null], default: null },
    settings: {
      countKua: { type: Boolean, default: false },
      countName: { type: Boolean, default: false },
    },

    // Worked out on every save by the shared engine, never accepted from the client
    numbers: {
      driver: digit,
      conductor: digit,
      kua: { ...digit, default: null },
      nameTotal: Number,
      nameNumber: { ...digit, default: null },
      chosenNameTotal: { type: Number, default: null },
      chosenNameNumber: { ...digit, default: null },
      nameFit: { type: String, enum: ["aligned", "fair", "clash", null], default: null },
      counts: { type: [Number], default: undefined }, // how often 1..9 appear, in order
      missing: { type: [Number], default: undefined },
      completePlanes: { type: [String], default: undefined },
    },
  },
  { timestamps: true }
);

ProfileSchema.index({ userId: 1, updatedAt: -1 });

ProfileSchema.pre("validate", function (next) {
  const dob = { day: this.dob?.day, month: this.dob?.month, year: this.dob?.year };
  // A day of slack: the server clock may be behind the visitor's calendar.
  if (!isValidDate(dob) || isFuture(dob, new Date(Date.now() + 864e5))) {
    this.invalidate("dob", "Enter a real date of birth, from 1900 to today");
    return next();
  }
  this.numbers = computeNumbers(this);
  next();
});

export default mongoose.model("Profile", ProfileSchema);
