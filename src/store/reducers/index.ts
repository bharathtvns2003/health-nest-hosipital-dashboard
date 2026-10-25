import { combineReducers } from "redux";
import { analyticsReducer } from "@/features/doctor/analytics/analytics.logic";
import { consultationReducer } from "@/features/doctor/consultation/consultation.logic";
import { dashboardReducer } from "@/features/doctor/dashboard/dashboard.logic";
import { onlineReducer } from "@/features/doctor/online/online.logic";
import { profileReducer } from "@/features/doctor/profile/profile.logic";
import { scheduleReducer } from "@/features/doctor/schedule/schedule.logic";
import { signInReducer } from "@/features/doctor/sign-in/sign-in.logic";
import { summaryReducer } from "@/features/doctor/summary/summary.logic";
import { patientsReducer } from "./patients.reducer";

export const rootReducer = combineReducers({
  patients: patientsReducer,
  dashboard: dashboardReducer,
  schedule: scheduleReducer,
  summary: summaryReducer,
  consultation: consultationReducer,
  profile: profileReducer,
  analytics: analyticsReducer,
  online: onlineReducer,
  signIn: signInReducer,
});
