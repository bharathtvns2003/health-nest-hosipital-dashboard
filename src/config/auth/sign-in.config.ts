// Everything the shared sign-in page displays or tunes. One sign-in for every staff role;
// the backend's roles decide which workspace opens next.
import { PHONE_CONFIG } from "@/config/phone.config";
export const SIGN_IN_CONFIG = {
  phoneDigits: PHONE_CONFIG.digits,
  otpLength: 6,
  /** Element that hosts Firebase's invisible reCAPTCHA. */
  recaptchaContainerId: "sign-in-recaptcha",
  /** The hosted server can take a while to wake; say so after this long. */
  slowServer: {
    afterMs: 5_000,
    message: "The server is waking up. The first request after a quiet spell can take up to a minute.",
  },
  labels: {
    title: "Sign in to your workspace",
    subtitle: "Use the phone number your facility enrolled you with.",
    phone: "Phone number",
    phonePrefix: PHONE_CONFIG.countryCode,
    phonePlaceholder: "98765 43210",
    sendCode: "Send code",
    sending: "Sending…",
    resend: "Resend code",
    change: "Change",
    otpPrompt: "Enter the {length}-digit code sent to {prefix} {phone}",
    otpDigit: "Digit {position} of {length}",
    mockHint: "Test mode: any {length} digits work",
    verifyCode: "Verify & sign in",
    verifying: "Signing in…",
    backHome: "← Back to home",
  },
  /** Messages by error code; `default` covers anything else. */
  errors: {
    default: "Couldn't sign you in. Please try again.",
    NETWORK: "Couldn't reach the server. Check your connection and try again.",
    TIMEOUT: "The server is taking long to wake up. Please try again in a moment.",
    AUTH_NOT_CONFIGURED: "Phone sign-in is not configured for this app.",
    RATE_LIMITED: "Too many attempts. Try again in an hour.",
    PHONE_MISMATCH: "The verified number doesn't match the one entered.",
    TOKEN_INVALID: "Sign-in could not be verified. Request a new code.",
    TOKEN_EXPIRED: "The code has expired. Request a new one.",
    FIREBASE_INVALID_VERIFICATION_CODE: "That code isn't right. Check the SMS and try again.",
    FIREBASE_CODE_EXPIRED: "The code has expired. Request a new one.",
    FIREBASE_TOO_MANY_REQUESTS: "Too many attempts. Wait a while and try again.",
    FIREBASE_INVALID_PHONE_NUMBER: "That phone number isn't valid.",
    NOT_ENROLLED: "This number isn't enrolled at any facility. Ask your facility admin to add you.",
    SUSPENDED: "Your facility is currently suspended. Contact CareContext support.",
  },
  features: [
    "AI pre-consultation summaries, ready before the visit",
    "A unified, longitudinal patient timeline",
    "Consent-based and secure by design",
  ],
} as const;
