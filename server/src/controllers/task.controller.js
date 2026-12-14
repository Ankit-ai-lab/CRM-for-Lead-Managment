import { asyncHandler } from "../utils/asyncHandler.js";
import * as taskService from "../services/task.service.js";

export const list = asyncHandler(async (req, res) => {
  const tasks = await taskService.list(req.user._id, req.query);
  res.json({ success: true, count: tasks.length, tasks });
});

export const create = asyncHandler(async (req, res) => {
  const task = await taskService.create(req.user._id, req.body);
  res.status(201).json({ success: true, task });
});

export const update = asyncHandler(async (req, res) => {
  const task = await taskService.update(req.user._id, req.params.id, req.body);
  res.json({ success: true, task });
});

export const remove = asyncHandler(async (req, res) => {
  await taskService.remove(req.user._id, req.params.id);
  res.json({ success: true, message: "Task deleted" });
});
