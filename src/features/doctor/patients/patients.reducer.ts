import { createAsyncReducer } from "@/utils/store.utils";
import { searchPatients } from "./patients.actions";
import type { PatientSearchResult } from "./patients.types";

export const patientsSearchReducer = createAsyncReducer(searchPatients, [] as PatientSearchResult[]);
