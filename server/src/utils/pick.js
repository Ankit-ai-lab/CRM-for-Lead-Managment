/** Copy only the whitelisted keys that are present on `source`. */
export function pick(source = {}, keys) {
  const out = {};
  for (const key of keys) {
    if (source[key] !== undefined) out[key] = source[key];
  }
  return out;
}
