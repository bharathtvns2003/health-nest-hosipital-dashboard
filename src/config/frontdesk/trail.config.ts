// The facility admin's review trail (front-desk contract §13.1): consents the desk ticked
// without the patient's OTP, and tokens a doctor issued for their own sitting.
export const TRAIL_KINDS = ["TICKED_CONSENT", "SELF_ISSUED_TOKEN"] as const;

export const TRAIL_CONFIG = {
  title: "Review trail",
  description: "Consents ticked at the desk without the patient's OTP, and tokens doctors issued for their own sittings.",
  locale: "en-IN",
  /** The range shown when the page opens: this many days back to today. */
  defaultDays: 7,
  /** The backend allows at most 31 days at a time. */
  maxDays: 31,
  timeFormat: { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit", hour12: true },
  labels: {
    from: "From",
    to: "To",
    loading: "Loading the trail…",
    empty: "Nothing to review in these days.",
    caption: "Review trail",
    count: "{count} entries",
    countOne: "1 entry",
    tooLong: "Pick at most 31 days.",
  },
  columns: { at: "When", kind: "What", staff: "Staff", patient: "Patient", detail: "Details" },
  kinds: {
    TICKED_CONSENT: { label: "Ticked consent", tone: "warn" },
    SELF_ISSUED_TOKEN: { label: "Self-issued token", tone: "info" },
  },
  details: {
    consent: "{type} · {reason}",
    token: "Token {token} · {date}",
  },
  consentTypes: {
    HEALTH_DATA_POLICY: "Health data",
    SHARE_HISTORY_WITH_DOCTORS: "History sharing",
  },
  errors: {
    default: "Couldn't load the trail. Please try again.",
    ACCESS_DENIED: "Only the facility admin can see the review trail.",
    INVALID_RANGE: "Pick a range of at most 31 days, starting on or before its end.",
  },
} as const;
