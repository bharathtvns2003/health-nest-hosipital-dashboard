import { combineReducers } from "redux";
import { scheduleReducer } from "@/features/doctor/schedule/schedule.logic";
import { patientsReducer } from "./patients.reducer";

export const rootReducer = combineReducers({
  patients: patientsReducer,
  schedule: scheduleReducer,
});
