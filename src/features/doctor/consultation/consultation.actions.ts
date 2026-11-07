import { createAction, createAsyncActions } from "@/utils/store.utils";
import type { Investigation, Prescription } from "@/features/doctor/patient-record/patient-record.types";
import type {
  CompleteResult,
  ConsultationNotes,
  ConsultMedicine,
  Diagnosis,
  HistoryImage,
  HistoryImageRequest,
  LoadedConsultation,
  MedicineInput,
  MedicineMaster,
  OfflineRxResult,
  OrderedInvestigation,
  Consultation,
} from "./consultation.types";

type ForConsultation<T> = { consultationId: string } & T;

export const fetchConsultation = createAsyncActions<string, LoadedConsultation>("doctor/consultation/fetch");
export const saveNotes = createAsyncActions<ForConsultation<{ notes: Partial<ConsultationNotes> }>, Consultation>(
  "doctor/consultation/saveNotes",
);
export const addDiagnosis = createAsyncActions<ForConsultation<{ diagnosisName: string; icdCode?: string }>, Diagnosis>(
  "doctor/consultation/addDiagnosis",
);
export const removeDiagnosis = createAsyncActions<ForConsultation<{ diagnosisId: string }>, string>(
  "doctor/consultation/removeDiagnosis",
);
/** `tempId` labels the row shown while the POST is in flight. */
export const addMedicine = createAsyncActions<
  ForConsultation<{ body: MedicineInput; tempId: string }>,
  { medicine: ConsultMedicine; tempId: string }
>(
  "doctor/consultation/addMedicine",
);
export const updateMedicine = createAsyncActions<
  ForConsultation<{ consultMedicineId: string; patch: Partial<MedicineInput> }>,
  ConsultMedicine
>("doctor/consultation/updateMedicine");
export const removeMedicine = createAsyncActions<ForConsultation<{ consultMedicineId: string }>, string>(
  "doctor/consultation/removeMedicine",
);
export const addInvestigation = createAsyncActions<ForConsultation<{ investigationName: string }>, OrderedInvestigation>(
  "doctor/consultation/addInvestigation",
);
export const removeInvestigation = createAsyncActions<ForConsultation<{ investigationId: string }>, string>(
  "doctor/consultation/removeInvestigation",
);
export const searchMedicines = createAsyncActions<string, MedicineMaster[]>("doctor/consultation/searchMedicines");
export const uploadOfflineRx = createAsyncActions<ForConsultation<{ files: File[] }>, OfflineRxResult>(
  "doctor/consultation/uploadOfflineRx",
);
export const completeConsultation = createAsyncActions<string, CompleteResult>("doctor/consultation/complete");
export const fetchHistoryPrescriptions = createAsyncActions<string, Prescription[]>(
  "doctor/consultation/fetchHistoryPrescriptions",
);
export const fetchHistoryInvestigations = createAsyncActions<string, Investigation[]>(
  "doctor/consultation/fetchHistoryInvestigations",
);
export const openHistoryImage = createAsyncActions<HistoryImageRequest, HistoryImage>(
  "doctor/consultation/openHistoryImage",
);
/** Forget the last change's error (the doctor dismissed it or tried something else). */
export const clearSaveError = createAction("doctor/consultation/clearSaveError");
