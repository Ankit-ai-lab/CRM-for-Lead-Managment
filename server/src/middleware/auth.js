import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/** Require a valid `Authorization: Bearer <jwt>` header; sets req.user. */
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new AppError("Not authorized, no token", 401);

  const { id } = jwt.verify(token, env.jwtSecret);
  const user = await User.findById(id);
  if (!user) throw new AppError("Not authorized, user no longer exists", 401);

  req.user = user;
  next();
});
