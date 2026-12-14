import { asyncHandler } from "../utils/asyncHandler.js";
import * as leadService from "../services/lead.service.js";

export const list = asyncHandler(async (req, res) => {
  const leads = await leadService.list(req.user._id, req.query);
  res.json({ success: true, count: leads.length, leads });
});

export const get = asyncHandler(async (req, res) => {
  const lead = await leadService.get(req.user._id, req.params.id);
  res.json({ success: true, lead });
});

export const create = asyncHandler(async (req, res) => {
  const lead = await leadService.create(req.user._id, req.body);
  res.status(201).json({ success: true, lead });
});

export const update = asyncHandler(async (req, res) => {
  const lead = await leadService.update(req.user._id, req.params.id, req.body);
  res.json({ success: true, lead });
});

export const remove = asyncHandler(async (req, res) => {
  await leadService.remove(req.user._id, req.params.id);
  res.json({ success: true, message: "Lead deleted" });
});

export const reorder = asyncHandler(async (req, res) => {
  await leadService.reorder(req.user._id, req.body.updates);
  res.json({ success: true, message: "Pipeline updated" });
});
