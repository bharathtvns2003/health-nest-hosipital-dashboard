import { combineReducers } from "redux";
import { analyticsReducer } from "@/features/doctor/analytics/analytics.reducer";
import { consultationReducer } from "@/features/doctor/consultation/consultation.reducer";
import { dashboardReducer } from "@/features/doctor/dashboard/dashboard.reducer";
import { facilityReducer } from "@/features/doctor/facility/facility.reducer";
import { patientRecordReducer } from "@/features/doctor/patient-record/patient-record.reducer";
import { patientsSearchReducer } from "@/features/doctor/patients/patients.reducer";
import { profileReducer } from "@/features/doctor/profile/profile.reducer";
import { scheduleReducer } from "@/features/doctor/schedule/schedule.reducer";
import { signInReducer } from "@/features/doctor/sign-in/sign-in.reducer";
import { summaryReducer } from "@/features/doctor/summary/summary.reducer";

export const rootReducer = combineReducers({
  dashboard: dashboardReducer,
  schedule: scheduleReducer,
  summary: summaryReducer,
  consultation: consultationReducer,
  profile: profileReducer,
  analytics: analyticsReducer,
  signIn: signInReducer,
  facility: facilityReducer,
  patientRecord: patientRecordReducer,
  patientsSearch: patientsSearchReducer,
});
