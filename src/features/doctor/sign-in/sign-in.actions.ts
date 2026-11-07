import { createAction, createAsyncActions } from "@/utils/store.utils";
import type { SendOtpResponse, VerifyOtpRequest, VerifyOtpResponse } from "./sign-in.types";

export const sendOtp = createAsyncActions<string, SendOtpResponse>("doctor/signIn/sendOtp");

export const verifyOtp = createAsyncActions<VerifyOtpRequest, VerifyOtpResponse>("doctor/signIn/verifyOtp");

/** Back to the start: opening the page, or changing the number. */
export const resetSignIn = createAction("doctor/signIn/reset");
