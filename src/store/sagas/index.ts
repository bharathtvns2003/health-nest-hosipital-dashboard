import { all, fork } from "redux-saga/effects";
import { analyticsSaga } from "@/features/doctor/analytics/analytics.saga";
import { consultationSaga } from "@/features/doctor/consultation/consultation.saga";
import { dashboardSaga } from "@/features/doctor/dashboard/dashboard.saga";
import { workspaceSaga } from "@/features/auth/workspace/workspace.saga";
import { patientRecordSaga } from "@/features/doctor/patient-record/patient-record.saga";
import { patientsSearchSaga } from "@/features/doctor/patients/patients.saga";
import { profileSaga } from "@/features/doctor/profile/profile.saga";
import { scheduleSaga } from "@/features/doctor/schedule/schedule.saga";
import { signInSaga } from "@/features/auth/sign-in/sign-in.saga";
import { summarySaga } from "@/features/doctor/summary/summary.saga";
import { appointmentsSaga as frontdeskAppointmentsSaga } from "@/features/frontdesk/appointments/appointments.saga";
import { bookingSaga } from "@/features/frontdesk/booking/booking.saga";
import { doctorHoursSaga } from "@/features/frontdesk/doctor-hours/doctor-hours.saga";
import { deskDoctorsSaga } from "@/features/frontdesk/doctors/doctors.saga";
import { trailSaga } from "@/features/frontdesk/trail/trail.saga";
import { adminAccessSaga } from "@/features/admin/access/access.saga";
import { adminAdminsSaga } from "@/features/admin/admins/admins.saga";
import { adminAuditSaga } from "@/features/admin/audit/audit.saga";
import { adminFacilitiesSaga } from "@/features/admin/facilities/facilities.saga";
import { adminFacilityStaffSaga } from "@/features/admin/facility-staff/facility-staff.saga";

export function* rootSaga() {
  yield all([
    fork(dashboardSaga),
    fork(scheduleSaga),
    fork(summarySaga),
    fork(consultationSaga),
    fork(profileSaga),
    fork(analyticsSaga),
    fork(signInSaga),
    fork(workspaceSaga),
    fork(patientRecordSaga),
    fork(patientsSearchSaga),
    fork(frontdeskAppointmentsSaga),
    fork(bookingSaga),
    fork(deskDoctorsSaga),
    fork(doctorHoursSaga),
    fork(trailSaga),
    fork(adminAccessSaga),
    fork(adminFacilitiesSaga),
    fork(adminFacilityStaffSaga),
    fork(adminAdminsSaga),
    fork(adminAuditSaga),
  ]);
}
