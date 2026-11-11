import { takeLatest } from "redux-saga/effects";
import { platformApi } from "@/services/platform.service";
import { createApiSaga } from "@/utils/store.utils";
import { fetchPlatformMe } from "./access.actions";

export function* adminAccessSaga() {
  yield takeLatest(fetchPlatformMe.request.type, createApiSaga(fetchPlatformMe, platformApi.me));
}
