import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { EMAIL_RE, optionalUrl, strongPassword } from "../config/validation.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [80, "Name must be at most 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_RE, "Email is invalid"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      validate: strongPassword,
      select: false,
    },
    company: { type: String, trim: true, maxlength: [100, "Company must be at most 100 characters"], default: "" },
    avatar: { type: String, trim: true, default: "", validate: optionalUrl },
    role: { type: String, enum: ["owner", "member"], default: "owner" },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = function matchPassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model("User", userSchema);
