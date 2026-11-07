import type { ConfirmationResult, RecaptchaVerifier } from "firebase/auth";
import { FIREBASE_CONFIG, USES_MOCK_API } from "@/config/api";

// Phone OTP. The backend has no otp/send route: Firebase sends and checks the
// code, and the resulting ID token is exchanged at POST /auth/verify. Called
// from sagas only. With the mock API, no SMS is sent and the token is the
// backend's dev-mode form "dev:<phone>", which the mock accepts.

let confirmation: ConfirmationResult | null = null;
let verifier: RecaptchaVerifier | null = null;

export const isPhoneAuthConfigured = () =>
  USES_MOCK_API || Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);

/** Sends the SMS. `recaptchaContainerId` is an element that hosts the invisible reCAPTCHA. */
export async function sendPhoneOtp(phoneE164: string, recaptchaContainerId: string): Promise<void> {
  if (USES_MOCK_API) return;
  if (!isPhoneAuthConfigured()) throw Object.assign(new Error("Phone sign-in is not configured"), { code: "AUTH_NOT_CONFIGURED" });

  const [{ getApps, initializeApp }, { getAuth, RecaptchaVerifier: Verifier, signInWithPhoneNumber }] =
    await Promise.all([import("firebase/app"), import("firebase/auth")]);
  const app = getApps()[0] ?? initializeApp(FIREBASE_CONFIG);
  const auth = getAuth(app);
  verifier?.clear();
  verifier = new Verifier(auth, recaptchaContainerId, { size: "invisible" });
  try {
    confirmation = await signInWithPhoneNumber(auth, phoneE164, verifier);
  } catch (error) {
    verifier.clear();
    verifier = null;
    throw toFirebaseError(error);
  }
}

/** Checks the code and returns the token to send as `firebaseToken`. */
export async function confirmPhoneOtp(phoneE164: string, code: string): Promise<string> {
  if (USES_MOCK_API) return `dev:${phoneE164}`;
  if (!confirmation) throw Object.assign(new Error("No code was sent"), { code: "OTP_NOT_SENT" });
  try {
    const credential = await confirmation.confirm(code);
    return await credential.user.getIdToken();
  } catch (error) {
    throw toFirebaseError(error);
  }
}

/** Firebase codes ("auth/invalid-verification-code") become error codes ("FIREBASE_INVALID_VERIFICATION_CODE"). */
function toFirebaseError(error: unknown): Error & { code: string } {
  const raw = error && typeof error === "object" && "code" in error ? String(error.code) : "unknown";
  const code = `FIREBASE_${raw.replace(/^auth\//, "").replace(/-/g, "_").toUpperCase()}`;
  return Object.assign(new Error(code), { code });
}
