import { takeLatest } from "redux-saga/effects";
import { patientsApi } from "@/services/doctor/patients.service";
import { createApiSaga } from "@/utils/store.utils";
import { searchPatients } from "./patients.actions";

export function* patientsSearchSaga() {
  yield takeLatest(searchPatients.request.type, createApiSaga(searchPatients, patientsApi.search));
}
