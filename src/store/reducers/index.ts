import { combineReducers } from "redux";
import { analyticsReducer } from "@/features/doctor/analytics/analytics.reducer";
import { consultationReducer } from "@/features/doctor/consultation/consultation.reducer";
import { dashboardReducer } from "@/features/doctor/dashboard/dashboard.reducer";
import { workspaceReducer } from "@/features/auth/workspace/workspace.reducer";
import { patientRecordReducer } from "@/features/doctor/patient-record/patient-record.reducer";
import { patientsSearchReducer } from "@/features/doctor/patients/patients.reducer";
import { profileReducer } from "@/features/doctor/profile/profile.reducer";
import { scheduleReducer } from "@/features/doctor/schedule/schedule.reducer";
import { signInReducer } from "@/features/auth/sign-in/sign-in.reducer";
import { summaryReducer } from "@/features/doctor/summary/summary.reducer";
import { appointmentsReducer as frontdeskAppointmentsReducer } from "@/features/frontdesk/appointments/appointments.reducer";
import { bookingReducer } from "@/features/frontdesk/booking/booking.reducer";
import { doctorHoursReducer } from "@/features/frontdesk/doctor-hours/doctor-hours.reducer";
import { deskDoctorsReducer } from "@/features/frontdesk/doctors/doctors.reducer";
import { trailReducer } from "@/features/frontdesk/trail/trail.reducer";
import { adminAccessReducer } from "@/features/admin/access/access.reducer";
import { adminAdminsReducer } from "@/features/admin/admins/admins.reducer";
import { adminAuditReducer } from "@/features/admin/audit/audit.reducer";
import { adminFacilitiesReducer } from "@/features/admin/facilities/facilities.reducer";
import { adminFacilityStaffReducer } from "@/features/admin/facility-staff/facility-staff.reducer";

export const rootReducer = combineReducers({
  dashboard: dashboardReducer,
  schedule: scheduleReducer,
  summary: summaryReducer,
  consultation: consultationReducer,
  profile: profileReducer,
  analytics: analyticsReducer,
  signIn: signInReducer,
  workspace: workspaceReducer,
  patientRecord: patientRecordReducer,
  patientsSearch: patientsSearchReducer,
  frontdeskAppointments: frontdeskAppointmentsReducer,
  frontdeskBooking: bookingReducer,
  frontdeskDoctors: deskDoctorsReducer,
  frontdeskDoctorHours: doctorHoursReducer,
  frontdeskTrail: trailReducer,
  adminAccess: adminAccessReducer,
  adminFacilities: adminFacilitiesReducer,
  adminFacilityStaff: adminFacilityStaffReducer,
  adminAdmins: adminAdminsReducer,
  adminAudit: adminAuditReducer,
});
