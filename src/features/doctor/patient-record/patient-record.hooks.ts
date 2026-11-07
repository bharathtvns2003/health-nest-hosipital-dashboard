import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import { useDoctorProfile } from "@/features/doctor/profile/profile.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useToday } from "@/hooks/time.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import {
  addAllergy,
  fetchRecordInvestigations,
  fetchRecordPrescriptions,
  fetchRecordSummary,
  fetchRecordVitals,
  openReport,
  recordVitals,
  resetRecordSaves,
  uploadReport,
} from "./patient-record.actions";
import type {
  AllergyRequest,
  Investigation,
  InvestigationRow,
  Prescription,
  PrescriptionEntry,
  RecordOptions,
  VitalField,
} from "./patient-record.types";
import {
  fullName,
  parseReadings,
  parseVitalsTemplate,
  toAllergyViews,
  toBpChart,
  toBpReadings,
  toConditionRows,
  toInvestigationRows,
  toPatientFacts,
  toPatientTitle,
  toPrescriptionEntries,
  toReadingsJson,
  toVitalsRecordedLabel,
  toVitalTiles,
} from "./patient-record.utils";

/** The doctor's vitals template as form fields. Used by the vitals form and the consultation pad. */
export function useVitalFields(): VitalField[] {
  const { profile } = useDoctorProfile();
  return useMemo(() => parseVitalsTemplate(profile?.vitalsTemplate), [profile?.vitalsTemplate]);
}

/** Loads one patient's record and offers the doctor's three writes: allergy, vitals, lab report. */
export function usePatientRecord(patientId: string | null, { vitalsLimit, appointmentId }: RecordOptions) {
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s.patientRecord);
  const fields = useVitalFields();
  const today = useToday();
  const [dialog, setDialog] = useState<"allergy" | "vitals" | { investigationId: string; name: string } | null>(null);
  const reportTab = useRef<Window | null>(null);

  useEffect(() => {
    if (!patientId) return;
    dispatch(fetchRecordSummary.request(patientId));
    dispatch(fetchRecordPrescriptions.request(patientId));
    dispatch(fetchRecordInvestigations.request(patientId));
    dispatch(fetchRecordVitals.request({ patientId, limit: vitalsLimit }));
  }, [dispatch, patientId, vitalsLimit]);

  // Close a dialog once its save went through.
  const saved =
    (dialog === "allergy" && state.allergySave.status === "succeeded") ||
    (dialog === "vitals" && state.vitalsSave.status === "succeeded") ||
    (typeof dialog === "object" && dialog !== null && state.reportUpload.status === "succeeded");
  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setDialog(null), 0);
    return () => window.clearTimeout(timer);
  }, [saved]);

  // The original report opens in the tab reserved when the doctor clicked.
  useEffect(() => {
    const tab = reportTab.current;
    if (!tab) return;
    if (state.reportFile.status === "succeeded" && state.reportFile.url) {
      tab.location.href = state.reportFile.url;
      reportTab.current = null;
    } else if (state.reportFile.status === "failed") {
      tab.close();
      reportTab.current = null;
    }
  }, [state.reportFile]);

  // Ignore data left from another patient while this one loads.
  const isCurrent = state.patientId === patientId;
  const summary = isCurrent ? state.summary.data : null;
  const vitals = useMemo(() => (isCurrent ? state.vitals.data : []), [isCurrent, state.vitals.data]);
  const prescriptions = useMemo(() => (isCurrent ? state.prescriptions.data : []), [isCurrent, state.prescriptions.data]);
  const investigations = useMemo(() => (isCurrent ? state.investigations.data : []), [isCurrent, state.investigations.data]);

  const view = useMemo(
    () => ({
      title: summary && today ? toPatientTitle(summary.profile, today) : summary ? fullName(summary.profile) : null,
      allergies: summary ? toAllergyViews(summary.allergies) : [],
      facts: summary ? toPatientFacts(summary.profile) : [],
      conditions: summary ? toConditionRows(summary.conditions) : [],
      vitalTiles: toVitalTiles(vitals[0], fields),
      vitalsRecordedLabel: vitals[0] ? toVitalsRecordedLabel(vitals[0]) : null,
      bpChart: toBpChart(toBpReadings(vitals)),
      prescriptions: toPrescriptionEntries(prescriptions),
      investigations: toInvestigationRows(investigations),
    }),
    [summary, today, vitals, fields, prescriptions, investigations],
  );

  const { errors, saveErrors } = PATIENT_RECORD_CONFIG;
  type Dialog = typeof dialog;
  const open = (next: Dialog) => {
    dispatch(resetRecordSaves());
    setDialog(next);
  };
  const onCloseDialog = useCallback(() => setDialog(null), []);

  return {
    profile: summary?.profile ?? null,
    patientName: summary ? fullName(summary.profile) : null,
    allergies: summary?.allergies ?? [],
    latestVitals: vitals[0] ?? null,
    /** This doctor's prescriptions for the patient, newest first as the API returns them. */
    prescriptions,
    latestReadings: vitals[0] ? parseReadings(vitals[0].readings) : {},
    view,
    fields,
    isLoading: !summary && state.summary.status !== "failed",
    error: isCurrent ? toErrorMessage(state.summary.error, errors) : null,
    errorCode: isCurrent ? state.summary.error : null,
    isVitalsLoading: vitals.length === 0 && (!isCurrent || state.vitals.status === "idle" || state.vitals.status === "loading"),
    isPrescriptionsLoading: state.prescriptions.status === "loading" && prescriptions.length === 0,
    isInvestigationsLoading: state.investigations.status === "loading" && investigations.length === 0,
    appointmentId: appointmentId ?? null,
    dialog,
    allergySave: { isSaving: state.allergySave.status === "loading", error: toErrorMessage(state.allergySave.error, saveErrors) },
    vitalsSave: { isSaving: state.vitalsSave.status === "loading", error: toErrorMessage(state.vitalsSave.error, saveErrors) },
    reportUpload: {
      isSaving: state.reportUpload.status === "loading",
      error: toErrorMessage(state.reportUpload.error, saveErrors),
    },
    onOpenAllergy: () => open("allergy"),
    onOpenVitals: () => open("vitals"),
    onOpenUpload: (row: InvestigationRow) => open({ investigationId: row.investigationId, name: row.name }),
    onCloseDialog,
    onSaveAllergy: (body: AllergyRequest) => {
      if (patientId) dispatch(addAllergy.request({ patientId, body }));
    },
    onSaveVitals: (values: Record<string, string>) => {
      const readings = toReadingsJson(values, fields);
      if (patientId && readings) dispatch(recordVitals.request({ patientId, appointmentId, readings }));
    },
    onUploadReport: (investigationId: string, files: File[]) => dispatch(uploadReport.request({ investigationId, files })),
    onOpenReport: (reportId: string) => {
      // Reserve the tab now, inside the click, so pop-up blockers allow it.
      reportTab.current = window.open("", "_blank");
      dispatch(openReport.request(reportId));
    },
  };
}

/** Prescriptions as timeline entries; used by the consultation's full history. */
export function usePrescriptionEntries(prescriptions: Prescription[]): PrescriptionEntry[] {
  return useMemo(() => toPrescriptionEntries(prescriptions), [prescriptions]);
}

/** Tests as list rows; used by the consultation's full history. */
export function useInvestigationRows(investigations: Investigation[]): InvestigationRow[] {
  return useMemo(() => toInvestigationRows(investigations), [investigations]);
}
