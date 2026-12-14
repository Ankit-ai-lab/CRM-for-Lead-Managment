/* Shared react-hook-form rules so every form validates data the same way.
   The backend models enforce the same limits (server/src/config/validation.js). */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Optional leading +, then digits, spaces, dashes, dots or brackets.
const PHONE_RE = /^\+?[\d\s\-().]+$/;
const TAG_RE = /^[\w\s-]+$/;

const blank = (v) => v === undefined || v === null || String(v).trim() === "";

/** Required text with min/max length, ignoring surrounding whitespace. */
export const requiredText = (label, { min = 1, max = 100 } = {}) => ({
  validate: (v) => {
    const s = String(v ?? "").trim();
    if (!s) return `${label} is required`;
    if (s.length < min) return `${label} must be at least ${min} characters`;
    if (s.length > max) return `${label} must be at most ${max} characters`;
    return true;
  },
});

/** Optional text with a max length. */
export const optionalText = (label, max = 100) => ({
  validate: (v) => blank(v) || String(v).trim().length <= max || `${label} must be at most ${max} characters`,
});

export const email = ({ required = false } = {}) => ({
  validate: (v) => {
    if (blank(v)) return required ? "Email is required" : true;
    return EMAIL_RE.test(String(v).trim()) || "Enter a valid email, e.g. name@company.com";
  },
});

export const phone = {
  validate: (v) => {
    if (blank(v)) return true;
    const s = String(v).trim();
    const digits = s.replace(/\D/g, "").length;
    if (!PHONE_RE.test(s)) return "Phone can only contain digits, spaces, +, -, ( )";
    if (digits < 7 || digits > 15) return "Phone must have 7 to 15 digits";
    return true;
  },
};

export const dealValue = {
  validate: (v) => {
    if (blank(v)) return "Deal value is required (use 0 if unknown)";
    const n = Number(v);
    if (!Number.isFinite(n)) return "Deal value must be a number";
    if (n < 0) return "Deal value cannot be negative";
    if (n > 1_000_000_000) return "Deal value is too large";
    return true;
  },
};

export const url = {
  validate: (v) => {
    if (blank(v)) return true;
    try {
      const u = new URL(String(v).trim());
      return ["http:", "https:"].includes(u.protocol) || "URL must start with http:// or https://";
    } catch {
      return "Enter a valid URL, e.g. https://example.com/photo.jpg";
    }
  },
};

/** New passwords: 8+ characters with at least one letter and one number. */
export const newPassword = {
  validate: (v) => {
    if (!v) return "Password is required";
    if (v.length < 8) return "Password must be at least 8 characters";
    if (v.length > 72) return "Password must be at most 72 characters";
    if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return "Password must include a letter and a number";
    return true;
  },
};

/** Comma-separated tags: at most 10, each 1–30 chars of letters, digits, spaces or dashes. */
export const tags = {
  validate: (v) => {
    if (blank(v)) return true;
    const list = String(v).split(",").map((t) => t.trim()).filter(Boolean);
    if (list.length > 10) return "Use at most 10 tags";
    const bad = list.find((t) => t.length > 30 || !TAG_RE.test(t));
    return !bad || `Invalid tag "${bad}": letters, numbers, spaces and dashes only (max 30)`;
  },
};

/** Optional YYYY-MM-DD date; when `notPast`, it can't be before today. */
export const date = ({ notPast = false } = {}) => ({
  validate: (v) => {
    if (blank(v)) return true;
    const d = new Date(`${v}T00:00:00`);
    if (Number.isNaN(d.getTime())) return "Enter a valid date";
    const year = d.getFullYear();
    if (year < 2000 || year > 2100) return "Enter a realistic date";
    if (notPast) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (d < today) return "Due date can't be in the past";
    }
    return true;
  },
});
