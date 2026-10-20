import { combineReducers } from "redux";
import { dashboardReducer } from "@/features/doctor/dashboard/dashboard.logic";
import { scheduleReducer } from "@/features/doctor/schedule/schedule.logic";
import { patientsReducer } from "./patients.reducer";

export const rootReducer = combineReducers({
  patients: patientsReducer,
  dashboard: dashboardReducer,
  schedule: scheduleReducer,
});
