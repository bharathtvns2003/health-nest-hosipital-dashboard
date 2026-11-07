import { createAsyncActions } from "@/utils/store.utils";
import type { PatientSearchResult } from "./patients.types";

export const searchPatients = createAsyncActions<string, PatientSearchResult[]>("doctor/patients/search");
