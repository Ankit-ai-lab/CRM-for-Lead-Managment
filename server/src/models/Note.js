import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
      minlength: [3, "Note must be at least 3 characters"],
      maxlength: [2000, "Note must be at most 2000 characters"],
    },
    lead: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", default: null },
    contact: { type: mongoose.Schema.Types.ObjectId, ref: "Contact", default: null },
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

export const Note = mongoose.model("Note", noteSchema);
