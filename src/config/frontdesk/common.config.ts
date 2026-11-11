// What every front desk feature shares: formats, labels and the consent rules (front-desk-api-contract.md).
import type { GENDERS } from "@/constants/enums";

/** How the desk records consent (contract §7.1). */
export const CONSENT_METHODS = ["DESK_OTP", "DESK_ATTESTED"] as const;

/** The consents the desk may record (contract §7.1). */
export const CONSENT_TYPES = ["HEALTH_DATA_POLICY", "SHARE_HISTORY_WITH_DOCTORS"] as const;

export const FRONTDESK_COMMON = {
  locale: "en-IN",
  /** The header clock's refresh rate (also decides which sittings are over). */
  clockEveryMs: 30_000,
  toastMs: 3_500,
  /** The fee box takes whole paise; the desk types rupees. */
  paisePerRupee: 100,
  currency: { style: "currency", currency: "INR", maximumFractionDigits: 0 },
  consentReasonMax: 255,
  timeFormat: { hour: "numeric", minute: "2-digit", hour12: true },
  shortDate: { weekday: "short", day: "2-digit", month: "short" },
  labels: {
    noValue: "—",
    age: "{age}y",
    metaSeparator: " · ",
    today: "Today",
    tomorrow: "Tomorrow",
    dateAtTime: "{date}, {time}",
    token: "#{token}",
    noToken: "App",
  },
  genders: { MALE: "Male", FEMALE: "Female", OTHER: "Other" },
  /** Messages for consent and OTP failures (contract §7.1, §17), shared by the token dialog and the visit panel. */
  consentErrors: {
    NO_FACILITY: "No facility to work at.",
    ACCESS_DENIED: "You can't do that for this patient.",
    PATIENT_NOT_FOUND: "That patient record no longer exists.",
    OWN_PHONE: "You can't act on records on your own phone number. Ask another staff member.",
    CONSENT_TYPE_NOT_ALLOWED: "The desk can't record that consent.",
    INVALID_METHOD: "Record consent by OTP or tick it with a reason.",
    OTP_TOKEN_REQUIRED: "Verify the code the patient read out first.",
    OTP_LIMIT_REACHED: "Too many OTP attempts this hour. Tick consent with a reason instead.",
    TOKEN_INVALID: "That code didn't work. Send a new one.",
    TOKEN_EXPIRED: "That code has expired. Send a new one.",
    OTP_PHONE_MISMATCH: "The code went to a different phone than this patient's record.",
    OTP_TOO_OLD: "That code is more than five minutes old. Send a new one.",
    REASON_REQUIRED: "Give a reason, such as: patient has no phone with them.",
    ATTESTED_CANNOT_SHARE_HISTORY: "Only the patient's OTP or the app can turn history sharing on.",
    FIREBASE_INVALID_VERIFICATION_CODE: "That code is wrong. Check it and try again.",
    FIREBASE_CODE_EXPIRED: "That code has expired. Send a new one.",
    FIREBASE_TOO_MANY_REQUESTS: "Too many codes sent. Wait a while, or tick consent with a reason.",
    FIREBASE_INVALID_PHONE_NUMBER: "That phone number can't receive a code.",
    AUTH_NOT_CONFIGURED: "Sending codes isn't set up here. Tick consent with a reason instead.",
  },
} as const satisfies {
  genders: Record<(typeof GENDERS)[number], string>;
  [key: string]: unknown;
};
