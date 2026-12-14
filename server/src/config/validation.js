/* Format rules shared by the models. They mirror the client's
   src/lib/validation.js so both sides accept exactly the same data. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Optional email: empty is allowed, otherwise must look like name@domain.tld. */
export const optionalEmail = {
  validator: (v) => !v || EMAIL_RE.test(v),
  message: "Email is invalid",
};

/** Optional phone: digits, spaces, + - ( ) . with 7–15 digits. */
export const optionalPhone = {
  validator: (v) => {
    if (!v) return true;
    const digits = v.replace(/\D/g, "").length;
    return /^\+?[\d\s\-().]+$/.test(v) && digits >= 7 && digits <= 15;
  },
  message: "Phone must contain 7 to 15 digits (digits, spaces, +, -, ( ) only)",
};

/** Optional http(s) URL. */
export const optionalUrl = {
  validator: (v) => {
    if (!v) return true;
    try {
      return ["http:", "https:"].includes(new URL(v).protocol);
    } catch {
      return false;
    }
  },
  message: "URL must be a valid http(s) address",
};

/** At most 10 tags, each 1–30 chars of letters, digits, spaces or dashes. */
export const tagList = {
  validator: (list) => list.length <= 10 && list.every((t) => /^[\w\s-]{1,30}$/.test(t)),
  message: "Use at most 10 tags; letters, numbers, spaces and dashes only (max 30 chars each)",
};

/** 8–72 chars with at least one letter and one number (checked before hashing). */
export const strongPassword = {
  validator: (v) => v.length >= 8 && v.length <= 72 && /[A-Za-z]/.test(v) && /\d/.test(v),
  message: "Password must be 8-72 characters and include a letter and a number",
};
