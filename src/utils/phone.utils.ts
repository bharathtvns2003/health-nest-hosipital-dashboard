// The 10-digit phone numbers staff type (sign-in, the console's enrolments) and their E.164 form.
import { PHONE_CONFIG } from "@/config/phone.config";

/** Keeps the digits only, up to `max` (a phone number, or an OTP code). */
export function toDigits(value: string, max: number = PHONE_CONFIG.digits): string {
  return value.replace(/\D/g, "").slice(0, max);
}

/** The whole local number has been typed. */
export const isValidPhone = (digits: string) => digits.length === PHONE_CONFIG.digits;

/** "9876543210" -> "+919876543210". */
export const toE164 = (digits: string) => `${PHONE_CONFIG.countryCode}${digits}`;

/** "+919876543210" -> "+91 98765 43210"; other shapes are shown as sent. */
export function toDisplayPhone(phone: string): string {
  const match = /^(\+91)(\d{5})(\d{5})$/.exec(phone);
  return match ? `${match[1]} ${match[2]} ${match[3]}` : phone;
}

/**
 * A typed number as the backend reads it (front-desk contract §6.1): 10 digits get the country
 * code, "0" or "91" before 10 digits is understood, "+…" is kept. Null when it can't be read.
 */
export function toE164Loose(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.startsWith("+")) return `+${trimmed.replace(/\D/g, "")}`;
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === PHONE_CONFIG.digits) return toE164(digits);
  if (digits.length === PHONE_CONFIG.digits + 1 && digits.startsWith("0")) return toE164(digits.slice(1));
  const code = PHONE_CONFIG.countryCode.slice(1);
  if (digits.length === PHONE_CONFIG.digits + code.length && digits.startsWith(code)) return `+${digits}`;
  return null;
}
