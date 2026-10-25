import { useEffect, useMemo } from "react";
import { takeLatest } from "redux-saga/effects";
import {
  DOCTOR_COMMON_CONFIG,
  type PATIENT_SEXES,
  type PILL_TONES,
} from "@/config/doctor/common.config";
import { DOCTOR_ENDPOINTS } from "@/config/doctor/endpoints.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import {
  SUMMARY_CONFIG,
  type INTAKE_MODES,
  type LAB_STATUSES,
  type VITAL_IDS,
} from "@/config/doctor/summary.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { apiClient } from "@/utils/api.utils";
import { formatISODate, isToday } from "@/utils/date.utils";
import { joinPath } from "@/utils/path.utils";
import { createApiSaga, createAsyncActions, createAsyncReducer } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type PatientSex = (typeof PATIENT_SEXES)[number];
export type VitalId = (typeof VITAL_IDS)[number];
export type LabStatus = (typeof LAB_STATUSES)[number];
export type IntakeMode = (typeof INTAKE_MODES)[number];

export type SummaryPatient = {
  id: string;
  name: string;
  age: number;
  sex: PatientSex;
  abhaLast4: string;
};

export type Vital = { id: VitalId; value: string; flagged?: boolean };
export type BpReading = { date: string; systolic: number; diastolic: number };
export type PastVisit = { date: string; source: string; note: string };
export type ListItem = { name: string; detail: string };
export type LabResult = ListItem & { status: LabStatus };

/** The patient summary, as the API sends it. Dates are "YYYY-MM-DD". */
export type PatientSummary = {
  patient: SummaryPatient;
  aiSummary: string;
  allergies: { substance: string; reaction: string }[];
  otherAllergies: string;
  intake: { mode: IntakeMode; language: string; languageNative: string; text: string };
  vitals: Vital[];
  bpTrend: BpReading[];
  pastVisits: PastVisit[];
  medicines: ListItem[];
  labs: LabResult[];
  conditions: string[];
  history: string;
  flags: ListItem[];
};

/** One reading as a range bar; positions are % of the chart height from the bottom. */
export type BpBar = {
  date: string;
  label: string;
  ariaLabel: string;
  systolic: number;
  diastolic: number;
  lowPercent: number;
  highPercent: number;
  elevated: boolean;
};

/** A horizontal line on the chart: a gridline or an elevated threshold. */
export type BpLine = { value: number; percent: number };

/** A value on the left axis; threshold values are highlighted. */
export type BpTick = BpLine & { threshold: boolean };

/** A row in an icon list (medicines, labs, flags), ready to render. */
export type InfoListItem = {
  key: string;
  name: string;
  detail: string;
  tag?: { label: string; tone: (typeof PILL_TONES)[number] };
};

export type BpChartView = {
  bars: BpBar[];
  gridlines: BpLine[];
  thresholds: BpLine[];
  /** Gridline and threshold values, each once, low to high. */
  ticks: BpTick[];
  title: string;
  legendElevated: string;
};

/* ------------------------------------------------------------------ */
/* Pure logic                                                          */
/* ------------------------------------------------------------------ */

/** Position of `value` on the chart scale, clamped to 0..100. */
export function toChartPercent(value: number, min: number, max: number): number {
  const percent = ((value - min) / (max - min)) * 100;
  return Math.min(100, Math.max(0, Math.round(percent)));
}

export function isBpElevated(reading: { systolic: number; diastolic: number }): boolean {
  const { systolicElevatedAt, diastolicElevatedAt } = SUMMARY_CONFIG.bpChart;
  return reading.systolic >= systolicElevatedAt || reading.diastolic >= diastolicElevatedAt;
}

export function toBpChart(readings: BpReading[], now = new Date()): BpChartView {
  const { bpChart, labels, locale, chartDateFormat } = SUMMARY_CONFIG;
  const { min, max, gridStep, systolicElevatedAt, diastolicElevatedAt } = bpChart;
  const toLine = (value: number): BpLine => ({ value, percent: toChartPercent(value, min, max) });

  const gridlines: BpLine[] = [];
  for (let value = min; value <= max; value += gridStep) gridlines.push(toLine(value));

  const thresholds = [toLine(systolicElevatedAt), toLine(diastolicElevatedAt)];
  const thresholdValues = new Set(thresholds.map((t) => t.value));
  const ticks = [...gridlines, ...thresholds]
    .filter((line, i, all) => all.findIndex((l) => l.value === line.value) === i)
    .sort((a, b) => a.value - b.value)
    .map((line) => ({ ...line, threshold: thresholdValues.has(line.value) }));

  return {
    bars: readings.map((r) => {
      const label = isToday(r.date, now) ? labels.today : formatISODate(r.date, locale, chartDateFormat);
      return {
        date: r.date,
        label,
        ariaLabel: fillTemplate(labels.bpReadingLabel, { ...r, date: label }),
        systolic: r.systolic,
        diastolic: r.diastolic,
        lowPercent: toChartPercent(r.diastolic, min, max),
        highPercent: toChartPercent(r.systolic, min, max),
        elevated: isBpElevated(r),
      };
    }),
    gridlines,
    thresholds,
    ticks,
    title: fillTemplate(labels.bpTrend, { count: readings.length }),
    legendElevated: fillTemplate(labels.bpLegendElevated, {
      systolic: systolicElevatedAt,
      diastolic: diastolicElevatedAt,
    }),
  };
}

/** "Akash M. · 28 · Male" */
export function toPatientTitle(patient: { name: string; age: number; sex: PatientSex }): string {
  const { separator, sexLabels } = DOCTOR_COMMON_CONFIG;
  return [patient.name, patient.age, sexLabels[patient.sex]].join(separator);
}

/** "Penicillin — severe rash (2019) · Sulfonamides — hives." */
export function toAllergyLine(allergies: PatientSummary["allergies"]): string {
  const { separator } = DOCTOR_COMMON_CONFIG;
  const { allergyItem, sentenceEnd } = SUMMARY_CONFIG.labels;
  return allergies.map((a) => fillTemplate(allergyItem, a)).join(separator) + sentenceEnd;
}

/** "BP elevated" when a vital is flagged, else null. */
export function toVitalsAlert(vitals: Vital[]): string | null {
  const flagged = vitals.find((v) => v.flagged);
  if (!flagged) return null;
  return fillTemplate(SUMMARY_CONFIG.labels.vitalFlagged, {
    vital: SUMMARY_CONFIG.vitals[flagged.id].label,
  });
}

export function toInfoItems(items: ListItem[]): InfoListItem[] {
  return items.map((item) => ({ key: item.name, ...item }));
}

export function toLabItems(labs: LabResult[]): InfoListItem[] {
  return labs.map(({ status, ...lab }) => ({
    key: lab.name,
    ...lab,
    tag: SUMMARY_CONFIG.labStatuses[status],
  }));
}

/** "Voice · हिंदी" */
export function toIntakeChip(intake: PatientSummary["intake"]): string {
  return [SUMMARY_CONFIG.intakeModes[intake.mode], intake.languageNative].join(
    DOCTOR_COMMON_CONFIG.separator,
  );
}

export function formatVisitDate(iso: string): string {
  const { locale, visitDateFormat } = SUMMARY_CONFIG;
  return formatISODate(iso, locale, visitDateFormat);
}

/* ------------------------------------------------------------------ */
/* Actions, reducer, saga                                              */
/* ------------------------------------------------------------------ */

export const fetchSummary = createAsyncActions<string, PatientSummary | null>(
  "doctor/summary/fetch",
);

export const summaryReducer = createAsyncReducer(fetchSummary, null);

export function* summarySaga() {
  yield takeLatest(
    fetchSummary.request.type,
    createApiSaga(fetchSummary, (patientId) =>
      apiClient.get<PatientSummary>(joinPath(DOCTOR_ENDPOINTS.patientSummary, patientId)),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

/** Everything the Summary page renders for `patientId`. */
export function useSummary(patientId: string) {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.summary);

  useEffect(() => {
    dispatch(fetchSummary.request(patientId));
  }, [dispatch, patientId]);

  // Ignore a summary left over from another patient while the new one loads.
  const summary = data?.patient.id === patientId ? data : null;
  const view = useMemo(
    () =>
      summary && {
        title: toPatientTitle(summary.patient),
        allergyLine: toAllergyLine(summary.allergies),
        vitalsAlert: toVitalsAlert(summary.vitals),
        intakeChip: toIntakeChip(summary.intake),
        intakeSource: fillTemplate(SUMMARY_CONFIG.labels.intakeSource, {
          language: summary.intake.language,
        }),
        bpChart: toBpChart(summary.bpTrend),
        medicines: toInfoItems(summary.medicines),
        labs: toLabItems(summary.labs),
        flags: toInfoItems(summary.flags),
      },
    [summary],
  );

  return {
    isLoading: !summary && (status === "idle" || status === "loading"),
    error: !summary && error ? SUMMARY_CONFIG.labels.loadError : null,
    summary,
    view,
    backHref: DOCTOR_ROUTES.dashboard,
    consultationHref: joinPath(DOCTOR_ROUTES.consultation, patientId),
  };
}
