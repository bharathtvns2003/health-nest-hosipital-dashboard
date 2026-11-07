// Sign-in endpoints (contract §1). Token refresh lives in apiClient itself, since it
// runs inside every call.
import { ENDPOINTS } from "@/constants/endpoints";
import type { VerifyRequest, VerifyResponse } from "@/features/doctor/sign-in/sign-in.types";
import { apiClient } from "@/utils/api.utils";

export const authApi = {
  /** Exchanges a Firebase ID token for the app's tokens. Slow when the server is waking up. */
  verify: (body: VerifyRequest) =>
    apiClient.post<VerifyResponse>(ENDPOINTS.auth.verify, body, { anonymous: true, long: true }),
  logout: (refreshToken: string) => apiClient.post<void>(ENDPOINTS.auth.logout, { refreshToken }),
};
