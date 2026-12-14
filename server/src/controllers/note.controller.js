import { asyncHandler } from "../utils/asyncHandler.js";
import * as noteService from "../services/note.service.js";

export const list = asyncHandler(async (req, res) => {
  const notes = await noteService.list(req.user._id, req.query);
  res.json({ success: true, count: notes.length, notes });
});

export const create = asyncHandler(async (req, res) => {
  const note = await noteService.create(req.user._id, req.body);
  res.status(201).json({ success: true, note });
});

export const update = asyncHandler(async (req, res) => {
  const note = await noteService.update(req.user._id, req.params.id, req.body);
  res.json({ success: true, note });
});

export const remove = asyncHandler(async (req, res) => {
  await noteService.remove(req.user._id, req.params.id);
  res.json({ success: true, message: "Note deleted" });
});
