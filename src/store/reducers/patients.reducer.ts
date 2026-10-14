import { fetchPatients, type Patient } from "@/store/actions";
import { createAsyncReducer } from "@/utils/store.utils";

export const patientsReducer = createAsyncReducer(fetchPatients, [] as Patient[]);
