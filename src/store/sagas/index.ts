import { all, fork } from "redux-saga/effects";
import { dashboardSaga } from "@/features/doctor/dashboard/dashboard.logic";
import { scheduleSaga } from "@/features/doctor/schedule/schedule.logic";
import { patientsSaga } from "./patients.saga";

export function* rootSaga() {
  yield all([fork(patientsSaga), fork(dashboardSaga), fork(scheduleSaga)]);
}
