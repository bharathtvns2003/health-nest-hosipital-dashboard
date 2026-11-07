import { createReducer } from "@/utils/store.utils";
import { resetSignIn, sendOtp, verifyOtp } from "./sign-in.actions";
import type { SignInState } from "./sign-in.types";

const initialState: SignInState = {
  sentTo: null,
  sendStatus: "idle",
  sendError: null,
  verifyStatus: "idle",
  verifyError: null,
  facilities: null,
};

export const signInReducer = createReducer(initialState, (on) => [
  on(resetSignIn, () => initialState),
  on(sendOtp.request, (state) => ({ ...state, sendStatus: "loading", sendError: null, verifyError: null })),
  on(sendOtp.success, (state, { sentTo }) => ({ ...state, sendStatus: "succeeded", verifyStatus: "idle", sentTo })),
  on(sendOtp.failure, (state, sendError) => ({ ...state, sendStatus: "failed", sendError })),
  on(verifyOtp.request, (state) => ({ ...state, verifyStatus: "loading", verifyError: null })),
  on(verifyOtp.success, (state, { facilities }) => ({ ...state, verifyStatus: "succeeded", facilities })),
  on(verifyOtp.failure, (state, verifyError) => ({ ...state, verifyStatus: "failed", verifyError })),
]);
