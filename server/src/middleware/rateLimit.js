import { rateLimit } from "express-rate-limit";

/* Per-IP rate limiters. Blocked requests get 429 in the app's standard
   { success: false, message } shape (see middleware/error.js) instead of the
   library's default plain-text body. Keying is per-IP (req.ip) by default —
   no trust-proxy assumptions are made here. */

const tooMany = (message) => (req, res) =>
  res.status(429).json({ success: false, message });

/** Brute-force guard for credential endpoints: 10 attempts / 15 min / IP. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: tooMany("Too many attempts from this IP. Please try again in 15 minutes."),
});

/** Protects paid AI endpoints: 20 requests / minute / IP. */
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: tooMany("Too many AI requests. Please slow down and try again in a minute."),
});
