import mongoose from "mongoose";
import { optionalEmail, optionalPhone, tagList } from "../config/validation.js";
import { LEAD_STAGES, PRIORITIES, LEAD_SOURCES } from "../config/constants.js";

const leadSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name must be at most 100 characters"],
    },
    email: { type: String, trim: true, lowercase: true, default: "", validate: optionalEmail },
    phone: { type: String, trim: true, default: "", validate: optionalPhone },
    company: { type: String, trim: true, maxlength: [100, "Company must be at most 100 characters"], default: "" },
    status: { type: String, enum: LEAD_STAGES, default: "New" },
    priority: { type: String, enum: PRIORITIES, default: "Medium" },
    source: { type: String, enum: LEAD_SOURCES, default: "Website" },
    value: {
      type: Number,
      min: [0, "Value cannot be negative"],
      max: [1_000_000_000, "Value is too large"],
      default: 0,
    },
    notes: { type: String, trim: true, maxlength: [2000, "Notes must be at most 2000 characters"], default: "" },
    tags: { type: [{ type: String, trim: true }], default: [], validate: tagList },
    order: { type: Number, default: 0 }, // position inside its Kanban column
    aiSummary: { type: String, default: "" },
    aiRiskScore: { type: Number, min: 0, max: 100, default: null },
  },
  { timestamps: true, versionKey: false }
);

leadSchema.index({ owner: 1, status: 1, order: 1 });

export const Lead = mongoose.model("Lead", leadSchema);
