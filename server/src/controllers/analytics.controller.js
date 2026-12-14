import { asyncHandler } from "../utils/asyncHandler.js";
import * as analyticsService from "../services/analytics.service.js";

export const overview = asyncHandler(async (req, res) => {
  const data = await analyticsService.overview(req.user._id);
  res.json({ success: true, ...data });
});
