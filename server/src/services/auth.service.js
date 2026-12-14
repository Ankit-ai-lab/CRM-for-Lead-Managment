import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { pick } from "../utils/pick.js";

const signToken = (user) =>
  jwt.sign({ id: user._id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

const authResult = (user) => ({ token: signToken(user), user });

export async function register(data) {
  const fields = pick(data, ["name", "email", "password", "company"]);
  if (fields.email && (await User.exists({ email: String(fields.email).toLowerCase() }))) {
    throw new AppError("An account with this email already exists", 409);
  }
  const user = await User.create(fields);
  return authResult(user);
}

export async function login({ email, password } = {}) {
  if (!email || !password) throw new AppError("Email and password are required", 400);
  const user = await User.findOne({ email: String(email).toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(String(password)))) {
    throw new AppError("Invalid email or password", 401);
  }
  return authResult(user);
}

/** Update name/company/avatar and, optionally, the password. Email is immutable. */
export async function updateProfile(userId, data) {
  const user = await User.findById(userId);
  user.set(pick(data, ["name", "company", "avatar", "password"]));
  await user.save();
  return user;
}
