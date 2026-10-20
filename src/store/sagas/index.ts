import { all, fork } from "redux-saga/effects";
import { scheduleSaga } from "@/features/doctor/schedule/schedule.logic";
import { patientsSaga } from "./patients.saga";

export function* rootSaga() {
  yield all([fork(patientsSaga), fork(scheduleSaga)]);
}
