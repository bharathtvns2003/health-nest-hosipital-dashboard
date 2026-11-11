import { takeLatest } from "redux-saga/effects";
import { deskTrailApi } from "@/services/frontdesk/trail.service";
import { createApiSaga } from "@/utils/store.utils";
import { fetchTrail } from "./trail.actions";

export function* trailSaga() {
  yield takeLatest(fetchTrail.request.type, createApiSaga(fetchTrail, deskTrailApi.list));
}
