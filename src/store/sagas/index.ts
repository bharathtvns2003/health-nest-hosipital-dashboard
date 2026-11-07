import { all, fork } from "redux-saga/effects";
import { analyticsSaga } from "@/features/doctor/analytics/analytics.saga";
import { consultationSaga } from "@/features/doctor/consultation/consultation.saga";
import { dashboardSaga } from "@/features/doctor/dashboard/dashboard.saga";
import { facilitySaga } from "@/features/doctor/facility/facility.saga";
import { patientRecordSaga } from "@/features/doctor/patient-record/patient-record.saga";
import { patientsSearchSaga } from "@/features/doctor/patients/patients.saga";
import { profileSaga } from "@/features/doctor/profile/profile.saga";
import { scheduleSaga } from "@/features/doctor/schedule/schedule.saga";
import { signInSaga } from "@/features/doctor/sign-in/sign-in.saga";
import { summarySaga } from "@/features/doctor/summary/summary.saga";

export function* rootSaga() {
  yield all([
    fork(dashboardSaga),
    fork(scheduleSaga),
    fork(summarySaga),
    fork(consultationSaga),
    fork(profileSaga),
    fork(analyticsSaga),
    fork(signInSaga),
    fork(facilitySaga),
    fork(patientRecordSaga),
    fork(patientsSearchSaga),
  ]);
}
