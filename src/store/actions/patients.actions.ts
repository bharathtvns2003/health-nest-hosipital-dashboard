import { createAsyncActions } from "@/utils/store.utils";

export type Patient = {
  id: string;
  name: string;
  ward: string;
  heartRate: number;
};

export const fetchPatients = createAsyncActions<void, Patient[]>("patients/fetch");
