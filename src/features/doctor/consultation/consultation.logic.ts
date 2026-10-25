import { useCallback, useEffect, useMemo } from "react";
import { takeLatest } from "redux-saga/effects";
import { DOCTOR_COMMON_CONFIG, type PATIENT_SEXES } from "@/config/doctor/common.config";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { DOCTOR_ENDPOINTS } from "@/config/doctor/endpoints.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useElapsedSeconds } from "@/hooks/time.hooks";
import { useDoctorProfile } from "@/features/doctor/profile/profile.logic";
import { apiClient } from "@/utils/api.utils";
import { formatClock, toISODate } from "@/utils/date.utils";
import { joinPath } from "@/utils/path.utils";
import {
  createAction,
  createApiSaga,
  createAsyncActions,
  createAsyncState,
  createReducer,
  type AsyncState,
} from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type PatientSex = (typeof PATIENT_SEXES)[number];

export type ConsultationPatient = {
  id: string;
  name: string;
  age: number;
  sex: PatientSex;
  abhaLast4: string;
  /** Pre-formatted vitals line, e.g. "BP 128/82 · P 72 · SpO₂ 98%". */
  vitalsLine: string;
};

export type Medicine = {
  id: string;
  name: string;
  strength: string;
  frequency: string;
  duration: string;
  timing: string;
};

export type MedicineField = Exclude<keyof Medicine, "id">;

/** The prescription being written. `followUp` is "YYYY-MM-DD". */
export type PrescriptionDraft = {
  diagnoses: string[];
  medicines: Medicine[];
  investigations: string[];
  advice: string;
  followUp: string;
};

export type DrugCatalog = { name: string; strengths: string[] }[];

export type Catalog = { drugs: DrugCatalog; diagnoses: string[]; investigations: string[] };

/** GET /consultations/{patientId}: everything needed to open the pad. */
export type ConsultationSetup = {
  patient: ConsultationPatient;
  draft: PrescriptionDraft;
  catalog: Catalog;
};

export type OfflinePrescription = { name: string; size: number; type: string };

/** POST /consultations/{patientId} body. Times are ISO strings. */
export type CompleteConsultationRequest = {
  patientId: string;
  startedAt: string;
  completedAt: string;
  prescription: PrescriptionDraft;
  offlinePrescription: OfflinePrescription | null;
};

export type CompleteConsultationResponse = { id: string; patientId: string; completedAt: string };

export type ConsultationState = {
  setup: AsyncState<ConsultationSetup | null>;
  draft: PrescriptionDraft | null;
  offlinePrescription: OfflinePrescription | null;
  /** Epoch ms; set once the pad opens. */
  startedAt: number | null;
  /** Epoch ms; set when the doctor completes. */
  completedAt: number | null;
  completion: AsyncState<CompleteConsultationResponse | null>;
};

/* ------------------------------------------------------------------ */
/* Pure logic                                                          */
/* ------------------------------------------------------------------ */

export function strengthsFor(drugs: DrugCatalog, name: string): readonly string[] {
  return drugs.find((d) => d.name === name)?.strengths ?? CONSULTATION_CONFIG.commonStrengths;
}

/** Sets one field; changing the drug also resets an unavailable strength to its first option. */
export function updateMedicine(
  medicine: Medicine,
  field: MedicineField,
  value: string,
  drugs: DrugCatalog,
): Medicine {
  const next = { ...medicine, [field]: value };
  if (field === "name") {
    const strengths = strengthsFor(drugs, value);
    if (!strengths.includes(next.strength)) next.strength = strengths[0] ?? "";
  }
  return next;
}

export function emptyMedicine(id: string): Medicine {
  return { id, name: "", strength: "", frequency: "", duration: "", timing: "" };
}

/** Adds `value` unless it is blank or already present. */
export function addUnique(list: string[], value: string): string[] {
  const v = value.trim();
  return !v || list.includes(v) ? list : [...list, v];
}

/** Returns an error message, or null when the file can be attached. */
export function validateUpload(file: { name: string; size: number; type: string }): string | null {
  const { maxMb, acceptedExtensions, tooLarge, badType } = CONSULTATION_CONFIG.upload;
  if (file.size > maxMb * 1024 * 1024) return fillTemplate(tooLarge, { maxMb });
  const ok =
    acceptedExtensions.test(file.name) ||
    file.type.startsWith("image/") ||
    file.type === "application/pdf";
  return ok ? null : badType;
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export const fetchConsultation = createAsyncActions<string, ConsultationSetup | null>(
  "doctor/consultation/fetch",
);
export const completeConsultation = createAsyncActions<
  CompleteConsultationRequest,
  CompleteConsultationResponse | null
>("doctor/consultation/complete");

export const startConsultation = createAction<number>("doctor/consultation/start");
export const addDiagnosis = createAction<string>("doctor/consultation/addDiagnosis");
export const removeDiagnosis = createAction<string>("doctor/consultation/removeDiagnosis");
export const addInvestigation = createAction<string>("doctor/consultation/addInvestigation");
export const removeInvestigation = createAction<string>("doctor/consultation/removeInvestigation");
export const addMedicine = createAction<string>("doctor/consultation/addMedicine");
export const editMedicine = createAction<{ id: string; field: MedicineField; value: string }>(
  "doctor/consultation/editMedicine",
);
export const removeMedicine = createAction<string>("doctor/consultation/removeMedicine");
export const setAdvice = createAction<string>("doctor/consultation/setAdvice");
export const setFollowUp = createAction<string>("doctor/consultation/setFollowUp");
export const setOfflinePrescription = createAction<OfflinePrescription | null>(
  "doctor/consultation/setOfflinePrescription",
);

/* ------------------------------------------------------------------ */
/* Reducer                                                             */
/* ------------------------------------------------------------------ */

const initialState: ConsultationState = {
  setup: createAsyncState<ConsultationSetup | null>(null),
  draft: null,
  offlinePrescription: null,
  startedAt: null,
  completedAt: null,
  completion: createAsyncState<CompleteConsultationResponse | null>(null),
};

function withDraft(
  state: ConsultationState,
  update: (draft: PrescriptionDraft) => PrescriptionDraft,
): ConsultationState {
  return state.draft ? { ...state, draft: update(state.draft) } : state;
}

export const consultationReducer = createReducer(initialState, (on) => [
  // Opening a consultation starts from a clean slate.
  on(fetchConsultation.request, () => ({
    ...initialState,
    setup: { ...initialState.setup, status: "loading" },
  })),
  on(fetchConsultation.success, (state, data) => ({
    ...state,
    setup: { data, status: "succeeded", error: null },
    draft: data?.draft ?? null,
  })),
  on(fetchConsultation.failure, (state, error) => ({
    ...state,
    setup: { ...state.setup, status: "failed", error },
  })),
  on(startConsultation, (state, startedAt) => ({ ...state, startedAt })),

  on(addDiagnosis, (state, value) =>
    withDraft(state, (d) => ({ ...d, diagnoses: addUnique(d.diagnoses, value) })),
  ),
  on(removeDiagnosis, (state, value) =>
    withDraft(state, (d) => ({ ...d, diagnoses: d.diagnoses.filter((x) => x !== value) })),
  ),
  on(addInvestigation, (state, value) =>
    withDraft(state, (d) => ({ ...d, investigations: addUnique(d.investigations, value) })),
  ),
  on(removeInvestigation, (state, value) =>
    withDraft(state, (d) => ({ ...d, investigations: d.investigations.filter((x) => x !== value) })),
  ),
  on(addMedicine, (state, id) =>
    withDraft(state, (d) => ({ ...d, medicines: [...d.medicines, emptyMedicine(id)] })),
  ),
  on(editMedicine, (state, { id, field, value }) =>
    withDraft(state, (d) => ({
      ...d,
      medicines: d.medicines.map((m) =>
        m.id === id ? updateMedicine(m, field, value, state.setup.data?.catalog.drugs ?? []) : m,
      ),
    })),
  ),
  on(removeMedicine, (state, id) =>
    withDraft(state, (d) => ({ ...d, medicines: d.medicines.filter((m) => m.id !== id) })),
  ),
  on(setAdvice, (state, advice) => withDraft(state, (d) => ({ ...d, advice }))),
  on(setFollowUp, (state, followUp) => withDraft(state, (d) => ({ ...d, followUp }))),
  on(setOfflinePrescription, (state, offlinePrescription) => ({ ...state, offlinePrescription })),

  on(completeConsultation.request, (state, request) => ({
    ...state,
    completedAt: Date.parse(request.completedAt),
    completion: { ...state.completion, status: "loading", error: null },
  })),
  on(completeConsultation.success, (state, data) => ({
    ...state,
    completion: { data, status: "succeeded", error: null },
  })),
  // Saving failed: keep the pad open and the timer running.
  on(completeConsultation.failure, (state, error) => ({
    ...state,
    completedAt: null,
    completion: { ...state.completion, status: "failed", error },
  })),
]);

/* ------------------------------------------------------------------ */
/* Saga                                                                */
/* ------------------------------------------------------------------ */

export function* consultationSaga() {
  yield takeLatest(
    fetchConsultation.request.type,
    createApiSaga(fetchConsultation, (patientId) =>
      apiClient.get<ConsultationSetup>(joinPath(DOCTOR_ENDPOINTS.consultations, patientId)),
    ),
  );
  yield takeLatest(
    completeConsultation.request.type,
    createApiSaga(completeConsultation, (request) =>
      apiClient.post<CompleteConsultationResponse>(
        joinPath(DOCTOR_ENDPOINTS.consultations, request.patientId),
        request,
      ),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

/** Seconds since `startedAt`, ticking every second until `stoppedAt` is set. */
/** Everything the Consultation page renders for `patientId`, plus its handlers. */
export function useConsultation(patientId: string) {
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s.consultation);
  const { setup, draft, startedAt, completedAt, completion, offlinePrescription } = state;

  useEffect(() => {
    dispatch(fetchConsultation.request(patientId));
  }, [dispatch, patientId]);

  const loaded = setup.data?.patient.id === patientId ? setup.data : null;

  // The clock starts when the pad is ready, not when the request is sent.
  useEffect(() => {
    if (loaded && startedAt === null) dispatch(startConsultation(Date.now()));
  }, [dispatch, loaded, startedAt]);

  const seconds = useElapsedSeconds(startedAt, completedAt, CONSULTATION_CONFIG.timerIntervalMs);
  const isCompleted = completion.status === "succeeded";
  const drugs = loaded?.catalog.drugs;

  const { profile: doctor, isLoading: isProfileLoading } = useDoctorProfile();
  const { labels, locale, padDateFormat } = CONSULTATION_CONFIG;
  const { separator, sexLabels } = DOCTOR_COMMON_CONFIG;

  const view = useMemo(() => {
    if (!loaded) return null;
    const { patient } = loaded;
    return {
      title: fillTemplate(labels.title, { name: patient.name }),
      liveLabel: [labels.live, patient.name, patient.age].join(separator),
      ageSex: fillTemplate(labels.ageSexValue, { age: patient.age, sex: sexLabels[patient.sex] }),
      padDate:
        startedAt === null
          ? ""
          : new Intl.DateTimeFormat(locale, padDateFormat).format(new Date(startedAt)),
    };
  }, [loaded, startedAt, labels, separator, sexLabels, locale, padDateFormat]);

  const onComplete = useCallback(() => {
    if (!draft || startedAt === null) return;
    dispatch(
      completeConsultation.request({
        patientId,
        startedAt: new Date(startedAt).toISOString(),
        completedAt: new Date().toISOString(),
        prescription: draft,
        offlinePrescription,
      }),
    );
  }, [dispatch, draft, startedAt, offlinePrescription, patientId]);

  return {
    isLoading:
      (!loaded && (setup.status === "idle" || setup.status === "loading")) || isProfileLoading,
    error: loaded
      ? completion.error && labels.saveError
      : setup.error && labels.loadError,
    patient: loaded?.patient ?? null,
    catalog: loaded?.catalog ?? null,
    draft,
    view,
    doctor,
    clock: formatClock(seconds),
    isCompleted,
    isSaving: completion.status === "loading",
    hasOfflinePrescription: offlinePrescription !== null,
    minFollowUp: toISODate(new Date()),
    backHref: joinPath(DOCTOR_ROUTES.summary, patientId),
    dashboardHref: DOCTOR_ROUTES.dashboard,
    strengthOptions: (name: string) => strengthsFor(drugs ?? [], name),
    onAddDiagnosis: (v: string) => dispatch(addDiagnosis(v)),
    onRemoveDiagnosis: (v: string) => dispatch(removeDiagnosis(v)),
    onAddInvestigation: (v: string) => dispatch(addInvestigation(v)),
    onRemoveInvestigation: (v: string) => dispatch(removeInvestigation(v)),
    onAddMedicine: () => dispatch(addMedicine(crypto.randomUUID())),
    onEditMedicine: (id: string, field: MedicineField, value: string) =>
      dispatch(editMedicine({ id, field, value })),
    onRemoveMedicine: (id: string) => dispatch(removeMedicine(id)),
    onAdviceChange: (v: string) => dispatch(setAdvice(v)),
    onFollowUpChange: (v: string) => dispatch(setFollowUp(v)),
    onAttachOffline: (file: OfflinePrescription) => dispatch(setOfflinePrescription(file)),
    onRemoveOffline: () => dispatch(setOfflinePrescription(null)),
    onComplete,
  };
}
