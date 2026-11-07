import { useCallback, useEffect, useMemo, useState } from "react";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { useNextPatient } from "@/features/doctor/dashboard/dashboard.hooks";
import {
  useInvestigationRows,
  usePatientRecord,
  usePrescriptionEntries,
} from "@/features/doctor/patient-record/patient-record.hooks";
import type { PrescriptionEntry } from "@/features/doctor/patient-record/patient-record.types";
import { useDoctorProfile } from "@/features/doctor/profile/profile.hooks";
import { useStoredSession } from "@/hooks/session.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useElapsedSeconds, useToday } from "@/hooks/time.hooks";
import { formatClock, formatDayMonthYear, formatInstantTime } from "@/utils/date.utils";
import { toErrorMessage } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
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
import type {
  ConsultMedicine,
  HistoryImageRequest,
  HistoryTab,
  MedicineDraft,
  MedicineMaster,
  MedicineRowView,
  NoteField,
} from "./consultation.types";
import {
  EMPTY_DRAFT,
  canAddDraft,
  draftFromPick,
  icdFor,
  sinceFromComplaint,
  strengthsFor,
  toAgeSex,
  toAllergyWarning,
  toCompleteSummary,
  toCompletedView,
  toDiagnosisChips,
  toInvestigationChips,
  toLastPrescription,
  toLetterhead,
  toMedicineBody,
  toMedicineOptions,
  toMedicineSearchNote,
  toMedicinePatch,
  toRepeatBodies,
  toVitalsLine,
} from "./consultation.utils";

const NO_RESULTS: MedicineMaster[] = [];

/** Which medicine row the search box belongs to: a saved one (its id) or the draft. */
type SearchTarget = string | "draft";

/** The medicine catalogue search shared by every row; only the focused row shows results. */
function useMedicineSearch() {
  const dispatch = useAppDispatch();
  const search = useAppSelector((s) => s.consultation.medicineSearch);
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState<SearchTarget | null>(null);
  const { minLength, debounceMs } = CONSULTATION_CONFIG.medicineSearch;

  useEffect(() => {
    if (query.trim().length < minLength) return;
    const timer = window.setTimeout(() => dispatch(searchMedicines.request(query.trim())), debounceMs);
    return () => window.clearTimeout(timer);
  }, [dispatch, query, minLength, debounceMs]);

  const isSettled = search.query === query.trim() && (search.status === "succeeded" || search.status === "failed");
  const results = isSettled ? search.results : NO_RESULTS;
  const options = useMemo(() => toMedicineOptions(query, results, isSettled), [query, results, isSettled]);
  const note = toMedicineSearchNote(query, search);
  return {
    optionsFor: (row: SearchTarget) => (row === target ? options : []),
    noteFor: (row: SearchTarget) => (row === target ? note : null),
    onQuery: (row: SearchTarget, value: string) => {
      setTarget(row);
      setQuery(value);
    },
    onClose: () => setTarget(null),
  };
}

/** The full-history panel (§8): consent-gated lists and the watermarked viewer. */
function useHistoryPanel(consultationId: string) {
  const dispatch = useAppDispatch();
  const { history, image } = useAppSelector((s) => s.consultation);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<HistoryTab>("prescriptions");
  const [viewing, setViewing] = useState<HistoryImageRequest | null>(null);
  const prescriptions = usePrescriptionEntries(history.prescriptions.data);
  const tests = useInvestigationRows(history.investigations.data);
  const { history: labels, historyErrors } = CONSULTATION_CONFIG;

  // Release each watermarked image once it is replaced or the viewer closes.
  useEffect(() => {
    const url = image.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [image.url]);

  const onClose = useCallback(() => {
    setOpen(false);
    setViewing(null);
  }, []);

  const view = (request: HistoryImageRequest) => {
    setViewing(request);
    dispatch(openHistoryImage.request(request));
  };

  const gateCode = history.prescriptions.error;
  const gate =
    gateCode === "CONSENT_REQUIRED" ? labels.consentRequired : gateCode === "CONSULTATION_NOT_ACTIVE" ? labels.notActive : null;
  const listError = tab === "prescriptions" ? history.prescriptions.error : history.investigations.error;
  const pageCount = viewing?.kind === "page" ? (history.prescriptions.data.find((p) => p.prescriptionId === viewing.prescriptionId)?.pageCount ?? 1) : 1;

  return {
    isOpen: open,
    tab,
    gate,
    isLoading:
      (tab === "prescriptions" ? history.prescriptions.status : history.investigations.status) === "loading",
    error: gate ? null : toErrorMessage(listError, historyErrors),
    prescriptions,
    tests,
    viewer: viewing
      ? {
          title:
            viewing.kind === "page"
              ? fillTemplate(labels.pageOf, { page: viewing.page + 1, count: pageCount })
              : (history.investigations.data.flatMap((i) => i.reports).find((r) => r.reportId === viewing.reportId)
                  ?.fileName ?? ""),
          url: image.status === "succeeded" ? image.url : null,
          isLoading: image.status === "loading",
          error: toErrorMessage(image.error, historyErrors),
          canPrevious: viewing.kind === "page" && viewing.page > 0,
          canNext: viewing.kind === "page" && viewing.page < pageCount - 1,
        }
      : null,
    onOpen: () => {
      setOpen(true);
      dispatch(fetchHistoryPrescriptions.request(consultationId));
    },
    onClose,
    onTab: (next: HistoryTab) => {
      setTab(next);
      setViewing(null);
      if (next === "tests") dispatch(fetchHistoryInvestigations.request(consultationId));
    },
    onViewPages: (entry: PrescriptionEntry) =>
      view({ consultationId, kind: "page", prescriptionId: entry.prescriptionId, page: 0 }),
    onViewReport: (reportId: string) => view({ consultationId, kind: "report", reportId }),
    onPage: (step: 1 | -1) => {
      if (viewing?.kind === "page") view({ ...viewing, page: viewing.page + step });
    },
    onBack: () => setViewing(null),
  };
}

/** Everything the Consultation page renders for `consultationId`, plus its handlers. */
export function useConsultation(consultationId: string) {
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s.consultation);
  const { profile: doctor } = useDoctorProfile();
  const session = useStoredSession();
  const search = useMedicineSearch();
  const history = useHistoryPanel(consultationId);
  const today = useToday();
  const [notes, setNotes] = useState<Partial<Record<NoteField, string>>>({});
  const [draft, setDraft] = useState<MedicineDraft | null>(null);
  const [draftStrengths, setDraftStrengths] = useState<readonly string[]>(CONSULTATION_CONFIG.commonStrengths);
  /** The draft just sent: restored to the draft row if its add fails. */
  const [sentDraft, setSentDraft] = useState<MedicineDraft | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [repeatSkipped, setRepeatSkipped] = useState<string[]>([]);
  const [edits, setEdits] = useState<Record<string, Partial<MedicineDraft>>>({});
  const [strengths, setStrengths] = useState<Record<string, readonly string[]>>({});
  const [rxFiles, setRxFiles] = useState<File[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [uploadingRx, setUploadingRx] = useState(false);
  const onCancelComplete = useCallback(() => setConfirming(false), []);

  useEffect(() => {
    dispatch(fetchConsultation.request(consultationId));
  }, [dispatch, consultationId]);

  // Ignore a consultation left from another id while this one loads.
  const consultation = state.consultationId === consultationId ? state.consultation.data : null;
  const record = usePatientRecord(consultation?.patientId ?? null, {
    vitalsLimit: PATIENT_RECORD_CONFIG.vitalsLimit.summary,
  });

  // A medicine shows on the pad as soon as it is added; if the add fails it goes back to the draft row.
  const pendingCount = state.pendingMedicines.length;
  const addFailed = sentDraft !== null && pendingCount === 0 && state.save.status === "failed";
  const addDone = sentDraft !== null && pendingCount === 0 && state.save.status === "succeeded";
  useEffect(() => {
    if (!addFailed && !addDone) return;
    const timer = window.setTimeout(() => {
      if (addFailed) setDraft(sentDraft);
      setSentDraft(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [addFailed, addDone, sentDraft]);

  // "Saved · 21:25" after each change reaches the server.
  useEffect(() => {
    if (state.save.status !== "succeeded") return;
    const timer = window.setTimeout(
      () => setSavedAt(formatInstantTime(new Date().toISOString(), CONSULTATION_CONFIG.locale)),
      0,
    );
    return () => window.clearTimeout(timer);
  }, [state.save.status]);

  const result = state.complete.result;
  const startedAt = consultation ? Date.parse(consultation.startedAt) : null;
  const stoppedAt = consultation?.endedAt
    ? Date.parse(consultation.endedAt)
    : result && startedAt !== null
      ? startedAt + result.durationSeconds * 1000
      : null;
  const elapsed = useElapsedSeconds(startedAt, stoppedAt, CONSULTATION_CONFIG.timerIntervalMs);

  const { labels, saveErrors, errors } = CONSULTATION_CONFIG;
  const isLive = consultation?.status === "IN_PROGRESS" && !result;
  const handwritten = state.handwritten;
  const patient = record.profile;
  const followUp = notes.followUpDate ?? consultation?.followUpDate ?? "";
  const allergies = record.allergies;
  const next = useNextPatient(result || consultation?.status === "COMPLETED" ? (consultation?.appointmentId ?? null) : null);
  const lastRx = useMemo(
    () => toLastPrescription(record.prescriptions, consultationId),
    [record.prescriptions, consultationId],
  );

  const view = useMemo(() => {
    if (!consultation) return null;
    const name = record.patientName ?? "";
    return {
      title: fillTemplate(labels.title, { name }),
      liveLabel: fillTemplate(labels.live, { name }),
      patientName: name,
      ageSex: patient ? toAgeSex(patient, today) : "",
      bloodGroup: patient?.bloodGroup ?? null,
      vitalsLine: toVitalsLine(record.latestReadings, record.fields),
      allergies: record.allergies.map((a) => a.allergenName).join(", "),
      padDate: today ? formatDayMonthYear(today, CONSULTATION_CONFIG.locale) : "",
      diagnoses: toDiagnosisChips(consultation.diagnoses),
      investigations: toInvestigationChips(consultation.investigations),
      medicines: [
        ...consultation.medicines.map((m) => ({ ...m, ...edits[m.consultMedicineId], isPending: false })),
        ...state.pendingMedicines.map((m) => ({ ...m, isPending: true })),
      ].map((m): MedicineRowView => ({ ...m, allergyWarning: toAllergyWarning(m, allergies) })),
      completeSummary: toCompleteSummary(
        consultation,
        consultation.medicines.map((m): ConsultMedicine => ({ ...m, ...toMedicinePatch(edits[m.consultMedicineId] ?? {}) })),
        handwritten,
        followUp,
      ),
      completed: isLive ? null : toCompletedView(consultation, result),
    };
  }, [
    consultation,
    patient,
    record,
    labels.title,
    labels.live,
    today,
    edits,
    handwritten,
    followUp,
    isLive,
    result,
    allergies,
    state.pendingMedicines,
  ]);

  const base = { consultationId };
  const noteValue = (field: NoteField) => notes[field] ?? consultation?.[field] ?? "";
  const since = noteValue("complaintDuration") ? null : sinceFromComplaint(noteValue("chiefComplaint"));
  const canAddMedicine = isLive && !handwritten && draft === null;
  const canRepeat = canAddMedicine && lastRx !== null && consultation?.medicines.length === 0 && pendingCount === 0;

  const startDraft = useCallback(() => {
    setDraft(EMPTY_DRAFT);
    setDraftStrengths(CONSULTATION_CONFIG.commonStrengths);
  }, []);
  const addDraft = useCallback(() => {
    if (!draft || !consultation || !canAddDraft(draft)) return;
    const order = consultation.medicines.length + pendingCount + 1;
    dispatch(addMedicine.request({ consultationId, body: toMedicineBody(draft, order), tempId: crypto.randomUUID() }));
    setSentDraft(draft);
    setDraft(null);
  }, [dispatch, draft, consultation, pendingCount, consultationId]);

  // Alt+N starts a medicine; Ctrl/⌘+Enter adds the one being written.
  useEffect(() => {
    if (!isLive) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey && event.code === "KeyN" && canAddMedicine) {
        event.preventDefault();
        startDraft();
      } else if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && draft) {
        event.preventDefault();
        addDraft();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isLive, canAddMedicine, draft, startDraft, addDraft]);

  return {
    isLoading: !consultation && state.consultation.status !== "failed",
    error: toErrorMessage(state.consultation.error, errors),
    consultation,
    view,
    letterhead: toLetterhead(doctor, session?.facilityName ?? ""),
    isLive,
    clock: formatClock(elapsed),
    saveLabel:
      state.save.status === "loading"
        ? labels.saving
        : state.save.status === "failed"
          ? labels.notSaved
          : savedAt
            ? fillTemplate(labels.savedAt, { time: savedAt })
            : labels.autosave,
    isSaveFailed: state.save.status === "failed",
    saveError: toErrorMessage(state.save.error, saveErrors),
    completeError: toErrorMessage(state.complete.error, saveErrors),
    handwritten,
    minFollowUp: today ?? "",
    backHref: DOCTOR_ROUTES.dashboard,
    dashboardHref: DOCTOR_ROUTES.dashboard,
    nextPatient: next ? { label: fillTemplate(CONSULTATION_CONFIG.complete.nextPatient, { name: next.name }), href: next.href } : null,
    sinceSuggestion: since ? fillTemplate(labels.sinceSuggestion, { value: since }) : null,
    onUseSince: () => {
      if (!since) return;
      setNotes((n) => ({ ...n, complaintDuration: since }));
      dispatch(saveNotes.request({ ...base, notes: { complaintDuration: since } }));
    },
    history,
    search,

    noteValue,
    onNoteChange: (field: NoteField, value: string) => setNotes((n) => ({ ...n, [field]: value })),
    onNoteCommit: (field: NoteField) => {
      const value = notes[field];
      if (value === undefined || !consultation) return;
      const next = value.trim() || null;
      if (next !== consultation[field]) dispatch(saveNotes.request({ ...base, notes: { [field]: next } }));
    },

    onAddDiagnosis: (name: string) => {
      if (name && !consultation?.diagnoses.some((d) => d.diagnosisName === name)) {
        dispatch(addDiagnosis.request({ ...base, diagnosisName: name, icdCode: icdFor(name) }));
      }
    },
    onRemoveDiagnosis: (diagnosisId: string) => dispatch(removeDiagnosis.request({ ...base, diagnosisId })),
    onAddInvestigation: (name: string) => {
      if (name && !consultation?.investigations.some((i) => i.investigationName === name)) {
        dispatch(addInvestigation.request({ ...base, investigationName: name }));
      }
    },
    onRemoveInvestigation: (investigationId: string) =>
      dispatch(removeInvestigation.request({ ...base, investigationId })),

    draft,
    draftStrengths,
    draftWarning: draft ? toAllergyWarning(draft, allergies) : null,
    canAddDraft: draft ? canAddDraft(draft) : false,
    canAddMedicine,
    onStartDraft: startDraft,
    repeat:
      canRepeat && lastRx
        ? {
            label: fillTemplate(labels.repeatLast, {
              date: formatDayMonthYear(lastRx.issuedDate, CONSULTATION_CONFIG.locale),
            }),
            onRepeat: () => {
              const { bodies, skipped } = toRepeatBodies(lastRx, 1);
              for (const body of bodies) dispatch(addMedicine.request({ ...base, body, tempId: crypto.randomUUID() }));
              setRepeatSkipped(skipped);
            },
          }
        : null,
    repeatNote: repeatSkipped.length ? fillTemplate(labels.repeatSkipped, { names: repeatSkipped.join(", ") }) : null,
    onDraftChange: (patch: Partial<MedicineDraft>) => setDraft((d) => (d ? { ...d, ...patch } : d)),
    onDraftPick: (name: string, master: MedicineMaster | null) => {
      setDraft((d) => (d ? { ...d, ...draftFromPick(name, master) } : d));
      setDraftStrengths(strengthsFor(master));
      search.onClose();
    },
    onDiscardDraft: () => setDraft(null),
    onAddDraft: addDraft,

    strengthsOf: (consultMedicineId: string) => strengths[consultMedicineId] ?? CONSULTATION_CONFIG.commonStrengths,
    /** Saved rows: text fields change locally and save on blur (`commit`); pickers save at once. */
    onEditMedicine: (consultMedicineId: string, patch: Partial<MedicineDraft>, commit: boolean) => {
      const merged = { ...edits[consultMedicineId], ...patch };
      setEdits((e) => ({ ...e, [consultMedicineId]: merged }));
      if (commit && Object.keys(merged).length) {
        dispatch(updateMedicine.request({ ...base, consultMedicineId, patch: toMedicinePatch(merged) }));
      }
    },
    onPickMedicine: (consultMedicineId: string, name: string, master: MedicineMaster | null) => {
      const change = toMedicinePatch(draftFromPick(name, master));
      setEdits((e) => ({ ...e, [consultMedicineId]: { ...e[consultMedicineId], ...change } }));
      setStrengths((s) => ({ ...s, [consultMedicineId]: strengthsFor(master) }));
      dispatch(updateMedicine.request({ ...base, consultMedicineId, patch: change }));
      search.onClose();
    },
    onRemoveMedicine: (consultMedicineId: string) => dispatch(removeMedicine.request({ ...base, consultMedicineId })),

    rxFiles,
    canUploadRx: !handwritten && (consultation?.medicines.length ?? 0) === 0,
    isUploadingRx: uploadingRx && state.save.status === "loading",
    onRxFilesChange: setRxFiles,
    onUploadRx: () => {
      if (!rxFiles.length) return;
      setUploadingRx(true);
      dispatch(uploadOfflineRx.request({ ...base, files: rxFiles }));
    },

    onDismissError: () => dispatch(clearSaveError()),
    isConfirming: confirming,
    isCompleting: state.complete.status === "loading",
    onAskComplete: () => setConfirming(true),
    onCancelComplete,
    onComplete: () => {
      setConfirming(false);
      dispatch(completeConsultation.request(consultationId));
    },
  };
}

export type ConsultationView = ReturnType<typeof useConsultation>;
