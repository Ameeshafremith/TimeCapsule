export const MAX_PHOTO_BYTES = 450 * 1024;
export const validPhoto = (p) =>
  !!p && typeof p.id === "string" && /^\d{13}-[a-z0-9]{1,12}$/.test(p.id);
export function bytesToBase64(bytes) {
  const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i],
      b = bytes[i + 1] || 0,
      c = bytes[i + 2] || 0;
    out +=
      alphabet[a >> 2] +
      alphabet[((a & 3) << 4) | (b >> 4)] +
      (i + 1 < bytes.length ? alphabet[((b & 15) << 2) | (c >> 6)] : "=") +
      (i + 2 < bytes.length ? alphabet[c & 63] : "=");
  }
  return out;
}
export const MAX_BASE64_LENGTH = 600 * 1024;
export const validImageData = (value) =>
  typeof value === "string" &&
  value.length <= MAX_BASE64_LENGTH &&
  value.length % 4 === 0 &&
  value.startsWith("/9j/") &&
  /^[A-Za-z0-9+/]+={0,2}$/.test(value);
