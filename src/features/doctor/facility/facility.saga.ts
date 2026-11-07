import { takeLatest } from "redux-saga/effects";
import { staffApi } from "@/services/staff.service";
import { createApiSaga } from "@/utils/store.utils";
import { fetchFacilities } from "./facility.actions";

export function* facilitySaga() {
  yield takeLatest(fetchFacilities.request.type, createApiSaga(fetchFacilities, staffApi.myFacilities));
}
