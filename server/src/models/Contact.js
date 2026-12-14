import mongoose from "mongoose";
import { optionalEmail, optionalPhone, tagList } from "../config/validation.js";

const contactSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name must be at most 100 characters"],
    },
    title: { type: String, trim: true, maxlength: [100, "Title must be at most 100 characters"], default: "" },
    company: { type: String, trim: true, maxlength: [100, "Company must be at most 100 characters"], default: "" },
    email: { type: String, trim: true, lowercase: true, default: "", validate: optionalEmail },
    phone: { type: String, trim: true, default: "", validate: optionalPhone },
    tags: { type: [{ type: String, trim: true }], default: [], validate: tagList },
    favorite: { type: Boolean, default: false },
    notes: { type: String, trim: true, maxlength: [2000, "Notes must be at most 2000 characters"], default: "" },
  },
  { timestamps: true, versionKey: false }
);

export const Contact = mongoose.model("Contact", contactSchema);
