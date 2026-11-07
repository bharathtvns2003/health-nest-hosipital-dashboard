import type { FacilityMembership } from "@/features/doctor/facility/facility.types";
import type { AsyncStatus } from "@/utils/store.utils";

/** POST /auth/verify request. */
export type VerifyRequest = {
  firebaseToken: string;
  phone: string;
  provider: "firebase";
  purpose: "LOGIN";
};

/** POST /auth/verify response `data`. `isNewUser` is about the patient profile, so the doctor app ignores it. */
export type VerifyResponse = {
  accessToken: string;
  refreshToken: string;
  isNewUser: boolean;
  user: { userId: string; phone: string; fullName: string | null; role: "PATIENT" | "DOCTOR" };
};

export type SendOtpResponse = { sentTo: string };

export type VerifyOtpRequest = { phone: string; code: string };

/** Where the verified account works; decides the next screen. */
export type VerifyOtpResponse = { facilities: FacilityMembership[] };

export type SignInOutcome =
  | { kind: "notEnrolled" }
  | { kind: "suspended" }
  | { kind: "single"; membership: FacilityMembership }
  | { kind: "choose" };

export type SignInState = {
  /** The number the last code went to (E.164). */
  sentTo: string | null;
  sendStatus: AsyncStatus;
  sendError: string | null;
  verifyStatus: AsyncStatus;
  verifyError: string | null;
  facilities: FacilityMembership[] | null;
};
