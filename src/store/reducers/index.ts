import { combineReducers } from "redux";
import { patientsReducer } from "./patients.reducer";

export const rootReducer = combineReducers({
  patients: patientsReducer,
});
