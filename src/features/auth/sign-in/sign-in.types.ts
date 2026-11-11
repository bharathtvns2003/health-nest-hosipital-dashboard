import type { STAFF_TYPES } from "@/config/auth/workspace.config";
import type { WorkspaceAccess } from "@/features/auth/workspace/workspace.types";
import type { AsyncStatus } from "@/utils/store.utils";

/** POST /auth/verify request. */
export type VerifyRequest = {
  firebaseToken: string;
  phone: string;
  provider: "firebase";
  purpose: "LOGIN";
};

/** Account roles (front-desk contract §16): the highest first; PATIENT is always last. */
export type AccountRole = (typeof STAFF_TYPES)[number] | "PATIENT";

/** POST /auth/verify response `data`. `isNewUser` is about the patient profile, so the staff app ignores it. */
export type VerifyResponse = {
  accessToken: string;
  refreshToken: string;
  isNewUser: boolean;
  user: { userId: string; phone: string; fullName: string | null; role: AccountRole; roles?: AccountRole[] };
};

export type SendOtpResponse = { sentTo: string };

export type VerifyOtpRequest = { phone: string; code: string };

/** Where the verified account may work; decides the next screen. */
export type VerifyOtpResponse = WorkspaceAccess;

export type SignInState = {
  /** The number the last code went to (E.164). */
  sentTo: string | null;
  sendStatus: AsyncStatus;
  sendError: string | null;
  verifyStatus: AsyncStatus;
  verifyError: string | null;
  access: WorkspaceAccess | null;
};
