import { AppError } from "@/lib/errors";

const indianMobilePattern = /^[6-9][0-9]{9}$/;
const e164Pattern = /^\+[1-9][0-9]{7,14}$/;

export function normalizePhoneToE164(value: string) {
  const compact = value.replace(/[\s()-]/g, "");

  if (e164Pattern.test(compact)) {
    return compact;
  }

  if (compact.startsWith("91") && indianMobilePattern.test(compact.slice(2))) {
    return `+${compact}`;
  }

  if (indianMobilePattern.test(compact)) {
    return `+91${compact}`;
  }

  throw new AppError(
    "Invalid owner phone number",
    "Enter a valid Indian mobile number, for example +919876543210.",
  );
}
