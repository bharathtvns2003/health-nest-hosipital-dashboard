import { takeLatest } from "redux-saga/effects";
import { authApi } from "@/services/auth.service";
import { staffApi } from "@/services/staff.service";
import { clearSessionStorage, getTokens } from "@/utils/session.utils";
import { createApiSaga } from "@/utils/store.utils";
import { fetchProfile, saveProfile, setPresence, signOut } from "./profile.actions";

/** Logs out on the server (best effort), then forgets the session locally either way. */
async function signOutRequest(): Promise<void> {
  const tokens = getTokens();
  try {
    if (tokens) await authApi.logout(tokens.refreshToken);
  } finally {
    clearSessionStorage();
  }
}

export function* profileSaga() {
  yield takeLatest(fetchProfile.request.type, createApiSaga(fetchProfile, staffApi.me));
  yield takeLatest(
    saveProfile.request.type,
    createApiSaga(saveProfile, ({ staffId, update }) => staffApi.updateProfile(staffId, update)),
  );
  yield takeLatest(
    setPresence.request.type,
    createApiSaga(setPresence, async ({ staffId, status }) => {
      await staffApi.setStatus(staffId, status);
      return status;
    }),
  );
  yield takeLatest(signOut.request.type, createApiSaga(signOut, signOutRequest));
}
