import { randomBytes } from "node:crypto";

// 24 bytes → 32 URL-safe base64 chars, well above the 22-char minimum.
export function generateToken(): string {
  return randomBytes(24).toString("base64url");
}
