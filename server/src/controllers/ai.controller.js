import { asyncHandler } from "../utils/asyncHandler.js";
import * as aiService from "../services/ai.service.js";

export const status = (req, res) => {
  res.json({ success: true, ...aiService.status() });
};

export const leadSummary = asyncHandler(async (req, res) => {
  const result = await aiService.leadSummary(req.user._id, req.body.leadId);
  res.json({ success: true, ...result });
});

export const generateEmail = asyncHandler(async (req, res) => {
  const result = await aiService.generateEmail(req.user._id, req.user, req.body);
  res.json({ success: true, ...result });
});

export const salesInsights = asyncHandler(async (req, res) => {
  const result = await aiService.salesInsights(req.user._id);
  res.json({ success: true, ...result });
});
