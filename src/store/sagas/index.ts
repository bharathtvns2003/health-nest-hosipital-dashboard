import { all, fork } from "redux-saga/effects";
import { analyticsSaga } from "@/features/doctor/analytics/analytics.logic";
import { consultationSaga } from "@/features/doctor/consultation/consultation.logic";
import { dashboardSaga } from "@/features/doctor/dashboard/dashboard.logic";
import { onlineSaga } from "@/features/doctor/online/online.logic";
import { profileSaga } from "@/features/doctor/profile/profile.logic";
import { scheduleSaga } from "@/features/doctor/schedule/schedule.logic";
import { signInSaga } from "@/features/doctor/sign-in/sign-in.logic";
import { summarySaga } from "@/features/doctor/summary/summary.logic";
import { patientsSaga } from "./patients.saga";

export function* rootSaga() {
  yield all([
    fork(patientsSaga),
    fork(dashboardSaga),
    fork(scheduleSaga),
    fork(summarySaga),
    fork(consultationSaga),
    fork(profileSaga),
    fork(analyticsSaga),
    fork(onlineSaga),
    fork(signInSaga),
  ]);
}
