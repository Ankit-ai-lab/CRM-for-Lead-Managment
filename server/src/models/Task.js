import mongoose from "mongoose";
import { PRIORITIES, TASK_STATUSES } from "../config/constants.js";

const taskSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [120, "Title must be at most 120 characters"],
    },
    description: { type: String, trim: true, maxlength: [1000, "Description must be at most 1000 characters"], default: "" },
    dueDate: { type: Date, default: null },
    status: { type: String, enum: TASK_STATUSES, default: "Pending" },
    priority: { type: String, enum: PRIORITIES, default: "Medium" },
    relatedLead: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", default: null },
    relatedContact: { type: mongoose.Schema.Types.ObjectId, ref: "Contact", default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false }
);

/* Keep completedAt in sync with status. */
taskSchema.pre("save", function syncCompletedAt() {
  if (!this.isModified("status")) return;
  if (this.status === "Completed") this.completedAt ??= new Date();
  else this.completedAt = null;
});

export const Task = mongoose.model("Task", taskSchema);
