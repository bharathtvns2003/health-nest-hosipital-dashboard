import { takeLatest } from "redux-saga/effects";
import { analyticsApi } from "@/services/doctor/dashboard.service";
import { createApiSaga } from "@/utils/store.utils";
import { fetchAnalytics } from "./analytics.actions";

export function* analyticsSaga() {
  yield takeLatest(fetchAnalytics.request.type, createApiSaga(fetchAnalytics, analyticsApi.get));
}
