import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { takeLatest } from "redux-saga/effects";
import { DOCTOR_ENDPOINTS } from "@/config/doctor/endpoints.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { SIGN_IN_CONFIG } from "@/config/doctor/sign-in.config";
import { useProfileSave } from "@/features/doctor/profile/profile.logic";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { apiClient } from "@/utils/api.utils";
import {
  type AsyncStatus,
  createAction,
  createApiSaga,
  createAsyncActions,
  createReducer,
} from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type SendOtpResponse = { sentTo: string };
export type VerifyOtpRequest = { phone: string; code: string };
export type VerifyOtpResponse = { verified: boolean };

export type SignInState = {
  /** The number the last code went to. */
  sentTo: string | null;
  sendStatus: AsyncStatus;
  verifyStatus: AsyncStatus;
  verified: boolean;
};

/* ------------------------------------------------------------------ */
/* Pure logic                                                          */
/* ------------------------------------------------------------------ */

/** Keeps the digits only, up to `max`. */
export function toDigits(value: string, max: number): string {
  return value.replace(/\D/g, "").slice(0, max);
}

export function isValidPhone(phone: string): boolean {
  return phone.length === SIGN_IN_CONFIG.phoneDigits;
}

export function isValidName(name: string): boolean {
  return name.trim().length >= SIGN_IN_CONFIG.minNameLength;
}

/* ------------------------------------------------------------------ */
/* Actions, reducer, saga                                              */
/* ------------------------------------------------------------------ */

export const sendOtp = createAsyncActions<string, SendOtpResponse>("doctor/signIn/sendOtp");
export const verifyOtp = createAsyncActions<VerifyOtpRequest, VerifyOtpResponse>(
  "doctor/signIn/verifyOtp",
);
/** Back to the start: opening the page, or changing a verified number. */
export const resetSignIn = createAction("doctor/signIn/reset");

const initialState: SignInState = {
  sentTo: null,
  sendStatus: "idle",
  verifyStatus: "idle",
  verified: false,
};

export const signInReducer = createReducer(initialState, (on) => [
  on(resetSignIn, () => initialState),
  on(sendOtp.request, (state) => ({ ...state, sendStatus: "loading", verified: false })),
  on(sendOtp.success, (state, { sentTo }) => ({
    ...state,
    sendStatus: "succeeded",
    verifyStatus: "idle",
    sentTo,
  })),
  on(sendOtp.failure, (state) => ({ ...state, sendStatus: "failed" })),
  on(verifyOtp.request, (state) => ({ ...state, verifyStatus: "loading" })),
  on(verifyOtp.success, (state, { verified }) => ({
    ...state,
    verifyStatus: verified ? "succeeded" : "failed",
    verified,
  })),
  on(verifyOtp.failure, (state) => ({ ...state, verifyStatus: "failed" })),
]);

export function* signInSaga() {
  yield takeLatest(
    sendOtp.request.type,
    createApiSaga(sendOtp, (phone) =>
      apiClient.post<SendOtpResponse>(DOCTOR_ENDPOINTS.sendOtp, { phone }),
    ),
  );
  yield takeLatest(
    verifyOtp.request.type,
    createApiSaga(verifyOtp, (request) =>
      apiClient.post<VerifyOtpResponse>(DOCTOR_ENDPOINTS.verifyOtp, request),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

/** The sign-in form: name, phone + OTP, specialty. Saves the profile, then opens the welcome splash. */
export function useSignIn() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { sentTo, sendStatus, verifyStatus, verified } = useAppSelector((s) => s.signIn);
  const { status: saveStatus, save } = useProfileSave();
  const { labels, phoneDigits, otpLength, specialties } = SIGN_IN_CONFIG;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    dispatch(resetSignIn());
  }, [dispatch]);

  useEffect(() => {
    if (submitted && saveStatus === "succeeded") router.push(DOCTOR_ROUTES.welcome);
  }, [submitted, saveStatus, router]);

  const otpSent = sendStatus === "succeeded" && sentTo !== null;
  const isSaving = submitted && saveStatus === "loading";
  const error =
    sendStatus === "failed"
      ? labels.sendError
      : verifyStatus === "failed"
        ? labels.verifyError
        : submitted && saveStatus === "failed"
          ? labels.saveError
          : null;

  return {
    name,
    phone,
    code,
    specialty,
    specialties,
    otpLength,
    verified,
    otpSent: otpSent && !verified,
    isSending: sendStatus === "loading",
    isVerifying: verifyStatus === "loading",
    isSaving,
    sendLabel: sendStatus === "loading" ? labels.sending : otpSent ? labels.resend : labels.verify,
    otpPrompt: fillTemplate(labels.otpPrompt, {
      length: otpLength,
      prefix: labels.phonePrefix,
      phone: sentTo ?? phone,
    }),
    otpHint: fillTemplate(labels.otpHint, { length: otpLength }),
    canSend: isValidPhone(phone) && sendStatus !== "loading",
    canVerify: code.length === otpLength && verifyStatus !== "loading",
    canContinue: isValidName(name) && verified && specialty !== "" && !isSaving,
    error,
    backHref: DOCTOR_ROUTES.landing,
    onNameChange: setName,
    onPhoneChange: (value: string) => setPhone(toDigits(value, phoneDigits)),
    onCodeChange: (value: string) => setCode(toDigits(value, otpLength)),
    onSpecialtyChange: setSpecialty,
    onSendOtp: () => {
      setCode("");
      dispatch(sendOtp.request(phone));
    },
    onVerify: () => dispatch(verifyOtp.request({ phone: sentTo ?? phone, code })),
    onChangeNumber: () => {
      setCode("");
      dispatch(resetSignIn());
    },
    onContinue: () => {
      setSubmitted(true);
      save({ name: name.trim(), specialty, phone });
    },
  };
}
