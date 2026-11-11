import { takeLatest } from "redux-saga/effects";
import { SIGN_IN_CONFIG } from "@/config/auth/sign-in.config";
import { authApi } from "@/services/auth.service";
import { platformApi } from "@/services/platform.service";
import { staffApi } from "@/services/staff.service";
import { confirmPhoneOtp, sendPhoneOtp } from "@/utils/phone-auth.utils";
import { setStoredSession, setTokens } from "@/utils/session.utils";
import { createApiSaga } from "@/utils/store.utils";
import { sendOtp, verifyOtp } from "./sign-in.actions";
import type { VerifyOtpRequest, VerifyOtpResponse } from "./sign-in.types";

/** Firebase OTP -> app tokens -> the workspaces this account may open. */
async function verifyAndLoadFacilities({ phone, code }: VerifyOtpRequest): Promise<VerifyOtpResponse> {
  const firebaseToken = await confirmPhoneOtp(phone, code);
  const auth = await authApi.verify({ firebaseToken, phone, provider: "firebase", purpose: "LOGIN" });
  setTokens({ accessToken: auth.accessToken, refreshToken: auth.refreshToken });
  // A previous user's facility must not leak into this session's X-Facility-Id.
  setStoredSession(null);
  const [memberships, platformAdmin] = await Promise.all([staffApi.myFacilities(), platformApi.isPlatformAdmin()]);
  return { memberships, platformAdmin };
}

export function* signInSaga() {
  yield takeLatest(
    sendOtp.request.type,
    createApiSaga(sendOtp, async (phone) => {
      await sendPhoneOtp(phone, SIGN_IN_CONFIG.recaptchaContainerId);
      return { sentTo: phone };
    }),
  );
  yield takeLatest(verifyOtp.request.type, createApiSaga(verifyOtp, verifyAndLoadFacilities));
}
