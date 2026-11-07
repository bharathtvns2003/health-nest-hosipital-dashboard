import { createAsyncState, createReducer } from "@/utils/store.utils";
import {
  addDiagnosis,
  addInvestigation,
  addMedicine,
  clearSaveError,
  completeConsultation,
  fetchConsultation,
  fetchHistoryInvestigations,
  fetchHistoryPrescriptions,
  openHistoryImage,
  removeDiagnosis,
  removeInvestigation,
  removeMedicine,
  saveNotes,
  searchMedicines,
  updateMedicine,
  uploadOfflineRx,
} from "./consultation.actions";
import type { Consultation, ConsultationState } from "./consultation.types";

const initialState: ConsultationState = {
  consultationId: null,
  consultation: createAsyncState(null),
  handwritten: false,
  save: { status: "idle", error: null },
  medicineSearch: { query: null, results: [], status: "idle" },
  pendingMedicines: [],
  complete: { status: "idle", error: null, result: null },
  history: { prescriptions: createAsyncState([]), investigations: createAsyncState([]) },
  image: { key: null, status: "idle", url: null, error: null },
};

const saving = (s: ConsultationState): ConsultationState => ({ ...s, save: { status: "loading", error: null } });
const failed = (s: ConsultationState, error: string): ConsultationState => ({ ...s, save: { status: "failed", error } });

/** Applies `change` to the loaded consultation and marks the save done. */
function saved(s: ConsultationState, change: (c: Consultation) => Consultation): ConsultationState {
  const data = s.consultation.data;
  return {
    ...s,
    save: { status: "succeeded", error: null },
    consultation: data ? { ...s.consultation, data: change(data) } : s.consultation,
  };
}

export const consultationReducer = createReducer(initialState, (on) => [
  // A different consultation starts from empty, so nothing from the previous one shows while loading.
  on(fetchConsultation.request, (s, consultationId) =>
    s.consultationId === consultationId
      ? { ...s, consultation: { ...s.consultation, status: "loading", error: null } }
      : { ...initialState, consultationId, consultation: { data: null, status: "loading", error: null } },
  ),
  on(fetchConsultation.success, (s, { consultation, handwritten }) =>
    consultation.consultationId === s.consultationId
      ? { ...s, handwritten, consultation: { data: consultation, status: "succeeded", error: null } }
      : s,
  ),
  on(fetchConsultation.failure, (s, error) => ({ ...s, consultation: { ...s.consultation, status: "failed", error } })),

  on(saveNotes.request, saving),
  on(saveNotes.success, (s, data) => saved(s, () => data)),
  on(saveNotes.failure, failed),
  on(addDiagnosis.request, saving),
  on(addDiagnosis.success, (s, d) => saved(s, (c) => ({ ...c, diagnoses: [...c.diagnoses, d] }))),
  on(addDiagnosis.failure, failed),
  on(removeDiagnosis.request, saving),
  on(removeDiagnosis.success, (s, id) =>
    saved(s, (c) => ({ ...c, diagnoses: c.diagnoses.filter((d) => d.diagnosisId !== id) })),
  ),
  on(removeDiagnosis.failure, failed),
  on(addMedicine.request, (s, { body, tempId }) => ({
    ...saving(s),
    pendingMedicines: [...s.pendingMedicines, { ...body, consultMedicineId: tempId }],
  })),
  on(addMedicine.success, (s, { medicine, tempId }) => ({
    ...saved(s, (c) => ({ ...c, medicines: [...c.medicines, medicine] })),
    pendingMedicines: s.pendingMedicines.filter((m) => m.consultMedicineId !== tempId),
  })),
  // The failure doesn't say which add failed, so every pending row goes; the hook restores the draft.
  on(addMedicine.failure, (s, error) => ({ ...failed(s, error), pendingMedicines: [] })),
  on(updateMedicine.request, saving),
  on(updateMedicine.success, (s, m) =>
    saved(s, (c) => ({
      ...c,
      medicines: c.medicines.map((x) => (x.consultMedicineId === m.consultMedicineId ? m : x)),
    })),
  ),
  on(updateMedicine.failure, failed),
  on(removeMedicine.request, saving),
  on(removeMedicine.success, (s, id) =>
    saved(s, (c) => ({ ...c, medicines: c.medicines.filter((m) => m.consultMedicineId !== id) })),
  ),
  on(removeMedicine.failure, failed),
  on(addInvestigation.request, saving),
  on(addInvestigation.success, (s, i) => saved(s, (c) => ({ ...c, investigations: [...c.investigations, i] }))),
  on(addInvestigation.failure, failed),
  on(removeInvestigation.request, saving),
  on(removeInvestigation.success, (s, id) =>
    saved(s, (c) => ({ ...c, investigations: c.investigations.filter((i) => i.investigationId !== id) })),
  ),
  on(removeInvestigation.failure, failed),
  on(uploadOfflineRx.request, saving),
  on(uploadOfflineRx.success, (s) => ({ ...saved(s, (c) => c), handwritten: true })),
  on(uploadOfflineRx.failure, failed),
  on(clearSaveError, (s) => ({ ...s, save: { status: "idle", error: null } })),

  on(searchMedicines.request, (s, query) => ({ ...s, medicineSearch: { query, results: [], status: "loading" } })),
  on(searchMedicines.success, (s, results) => ({ ...s, medicineSearch: { ...s.medicineSearch, results, status: "succeeded" } })),
  on(searchMedicines.failure, (s) => ({ ...s, medicineSearch: { ...s.medicineSearch, results: [], status: "failed" } })),

  on(completeConsultation.request, (s) => ({ ...s, complete: { status: "loading", error: null, result: null } })),
  on(completeConsultation.success, (s, result) => ({ ...s, complete: { status: "succeeded", error: null, result } })),
  on(completeConsultation.failure, (s, error) => ({ ...s, complete: { status: "failed", error, result: null } })),

  on(fetchHistoryPrescriptions.request, (s) => ({
    ...s,
    history: { ...s.history, prescriptions: { ...s.history.prescriptions, status: "loading", error: null } },
  })),
  on(fetchHistoryPrescriptions.success, (s, data) => ({
    ...s,
    history: { ...s.history, prescriptions: { data, status: "succeeded", error: null } },
  })),
  on(fetchHistoryPrescriptions.failure, (s, error) => ({
    ...s,
    history: { ...s.history, prescriptions: { ...s.history.prescriptions, status: "failed", error } },
  })),
  on(fetchHistoryInvestigations.request, (s) => ({
    ...s,
    history: { ...s.history, investigations: { ...s.history.investigations, status: "loading", error: null } },
  })),
  on(fetchHistoryInvestigations.success, (s, data) => ({
    ...s,
    history: { ...s.history, investigations: { data, status: "succeeded", error: null } },
  })),
  on(fetchHistoryInvestigations.failure, (s, error) => ({
    ...s,
    history: { ...s.history, investigations: { ...s.history.investigations, status: "failed", error } },
  })),

  on(openHistoryImage.request, (s) => ({ ...s, image: { key: null, status: "loading", url: null, error: null } })),
  on(openHistoryImage.success, (s, { key, url }) => ({ ...s, image: { key, status: "succeeded", url, error: null } })),
  on(openHistoryImage.failure, (s, error) => ({ ...s, image: { key: null, status: "failed", url: null, error } })),
]);
