import { takeLatest } from "redux-saga/effects";
import { staffApi } from "@/services/staff.service";
import { createApiSaga } from "@/utils/store.utils";
import { fetchProfile, saveProfile, setPresence } from "./profile.actions";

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
}
