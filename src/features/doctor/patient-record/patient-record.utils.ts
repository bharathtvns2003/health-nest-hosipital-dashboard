import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import { ageOn, formatDayMonthYear, formatInstantTime } from "@/utils/date.utils";
import { fillTemplate } from "@/utils/string.utils";
import type {
  Allergy,
  AllergyView,
  BpChartView,
  BpLine,
  BpReading,
  Condition,
  ConditionRow,
  Investigation,
  InvestigationRow,
  PatientFact,
  PatientProfile,
  Prescription,
  PrescriptionEntry,
  PrescriptionMedicine,
  Vital,
  VitalField,
  VitalTile,
} from "./patient-record.types";

const { labels, locale } = PATIENT_RECORD_CONFIG;

const separator = DOCTOR_COMMON_CONFIG.separator;

export function fullName(profile: Pick<PatientProfile, "firstName" | "lastName">): string {
  return [profile.firstName, profile.lastName].filter(Boolean).join(" ");
}

/** "Akash M. · 28 · Male" */
export function toPatientTitle(profile: PatientProfile, today: string): string {
  const age = ageOn(profile.dateOfBirth, today);
  const gender = profile.gender ? DOCTOR_COMMON_CONFIG.genderLabels[profile.gender] : null;
  return [fullName(profile), age, gender].filter((part) => part !== null && part !== "").join(separator);
}

export function toAllergyViews(allergies: Allergy[]): AllergyView[] {
  return allergies.map((a) => ({
    key: a.allergyId,
    text: a.reaction ? fillTemplate(labels.allergyItem, { name: a.allergenName, reaction: a.reaction }) : a.allergenName,
    severity: a.severity
      ? fillTemplate(labels.allergySeverity, { severity: PATIENT_RECORD_CONFIG.severities[a.severity] })
      : null,
    addedBy: a.recordedByName ? fillTemplate(labels.allergyAddedBy, { name: a.recordedByName }) : null,
  }));
}

/** The readings object inside a vital; anything unparseable reads as empty. */
export function parseReadings(readings: string): Record<string, string | number> {
  try {
    const value: unknown = JSON.parse(readings);
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, string | number>) : {};
  } catch {
    return {};
  }
}

/** The doctor's vitals template, or the default fields when it is unset or malformed. */
export function parseVitalsTemplate(template: string | null | undefined): VitalField[] {
  const fallback = [...PATIENT_RECORD_CONFIG.defaultVitals];
  if (!template) return fallback;
  try {
    const value: unknown = JSON.parse(template);
    if (!Array.isArray(value)) return fallback;
    const fields = value.filter(
      (f): f is VitalField => typeof f === "object" && f !== null && typeof (f as VitalField).key === "string",
    );
    return fields.length ? fields.map((f) => ({ key: f.key, label: f.label || f.key, unit: f.unit })) : fallback;
  } catch {
    return fallback;
  }
}

/** "128/82" -> { systolic: 128, diastolic: 82 }; null for anything else. */
export function parseBp(value: unknown): { systolic: number; diastolic: number } | null {
  if (typeof value !== "string") return null;
  const [systolic, diastolic] = value.split("/").map((n) => Number.parseInt(n, 10));
  return Number.isFinite(systolic) && Number.isFinite(diastolic) ? { systolic, diastolic } : null;
}

export function isBpElevated(reading: { systolic: number; diastolic: number }): boolean {
  const { systolicElevatedAt, diastolicElevatedAt } = PATIENT_RECORD_CONFIG.bpChart;
  return reading.systolic >= systolicElevatedAt || reading.diastolic >= diastolicElevatedAt;
}

/** "Last recorded 03 Oct 2026, 10:02" */
export function toVitalsRecordedLabel(vital: Vital): string {
  return fillTemplate(labels.vitalsRecorded, {
    date: formatDayMonthYear(vital.recordedAt, locale),
    time: formatInstantTime(vital.recordedAt, locale),
  });
}

export function toVitalTiles(latest: Vital | undefined, fields: VitalField[]): VitalTile[] {
  const readings = latest ? parseReadings(latest.readings) : {};
  return fields.map((f) => {
    const raw = readings[f.key];
    const bp = f.key === PATIENT_RECORD_CONFIG.bpKey ? parseBp(raw) : null;
    return {
      key: f.key,
      label: f.label,
      value: raw === undefined ? labels.notRecorded : String(raw),
      unit: raw === undefined ? null : (f.unit ?? null),
      flagged: bp ? isBpElevated(bp) : false,
    };
  });
}

/** BP readings oldest first; the API sends vitals newest first. */
export function toBpReadings(vitals: Vital[]): BpReading[] {
  return vitals
    .map((v) => ({ date: v.recordedAt, bp: parseBp(parseReadings(v.readings)[PATIENT_RECORD_CONFIG.bpKey]) }))
    .filter((r): r is { date: string; bp: { systolic: number; diastolic: number } } => r.bp !== null)
    .map((r) => ({ date: r.date, ...r.bp }))
    .reverse();
}

/** Position of `value` on the chart scale, clamped to 0..100. */
export function toChartPercent(value: number, min: number, max: number): number {
  const percent = ((value - min) / (max - min)) * 100;
  return Math.min(100, Math.max(0, Math.round(percent)));
}

export function toBpChart(readings: BpReading[]): BpChartView {
  const { bpChart, chartDateFormat } = PATIENT_RECORD_CONFIG;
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
    bars: readings.map((r, i) => {
      const label =
        i === readings.length - 1
          ? labels.latest
          : new Intl.DateTimeFormat(locale, chartDateFormat).format(new Date(r.date));
      return {
        date: r.date,
        label,
        ariaLabel: fillTemplate(labels.bpReadingLabel, { date: label, systolic: r.systolic, diastolic: r.diastolic }),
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
    legendElevated: fillTemplate(labels.bpLegendElevated, { systolic: systolicElevatedAt, diastolic: diastolicElevatedAt }),
  };
}

function toMedicineLine(m: PrescriptionMedicine): string {
  const { prescription, mealTimings } = PATIENT_RECORD_CONFIG;
  const parts = [fillTemplate(prescription.medicineLine, { name: m.medicineName, dosage: m.dosage ?? "" }).trim()];
  if (m.frequency) {
    parts.push(fillTemplate(prescription.frequency, { count: m.frequency, cadence: (m.frequencyType ?? "").toLowerCase() }));
  }
  if (m.mealTiming) parts.push(mealTimings[m.mealTiming]);
  if (m.durationDays) parts.push(fillTemplate(prescription.duration, { days: m.durationDays }));
  return parts.join(separator);
}

export function toPrescriptionEntries(prescriptions: Prescription[]): PrescriptionEntry[] {
  const { prescription, prescriptionSources, prescriptionStatuses } = PATIENT_RECORD_CONFIG;
  return prescriptions.map((p) => ({
    key: p.prescriptionId,
    prescriptionId: p.prescriptionId,
    date: formatDayMonthYear(p.issuedDate, locale),
    prescriber: [p.doctorName, p.clinicName].filter(Boolean).join(separator) || prescription.unknownPrescriber,
    tags: [
      { label: prescriptionSources[p.source ?? "PATIENT"], tone: "muted" },
      prescriptionStatuses[p.status],
    ],
    lines: p.medicines.map(toMedicineLine),
    note:
      p.medicines.length > 0
        ? null
        : p.pageCount > 0
          ? fillTemplate(prescription.scanPages, { count: p.pageCount })
          : prescription.noMedicines,
    pageCount: p.pageCount,
    pagesLabel: p.pageCount > 0 ? fillTemplate(prescription.viewPages, { count: p.pageCount }) : null,
  }));
}

export function toInvestigationRows(investigations: Investigation[]): InvestigationRow[] {
  const { investigation, investigationStatuses } = PATIENT_RECORD_CONFIG;
  return investigations.map((inv) => ({
    key: inv.investigationId,
    investigationId: inv.investigationId,
    name: inv.investigationName,
    detail: fillTemplate(investigation.ordered, { date: formatDayMonthYear(inv.orderedAt, locale) }),
    tag: investigationStatuses[inv.status],
    reports: inv.reports.map((r) => ({
      reportId: r.reportId,
      fileName: r.fileName,
      title: fillTemplate(investigation.reportTitle, {
        role: r.uploaderRole.toLowerCase(),
        date: formatDayMonthYear(r.uploadedAt, locale),
      }),
    })),
  }));
}

export function toConditionRows(conditions: Condition[]): ConditionRow[] {
  return conditions.map((c) => ({
    key: c.conditionId,
    name: c.conditionName,
    detail: [
      c.diagnosedDate
        ? fillTemplate(labels.conditionSince, { date: formatDayMonthYear(c.diagnosedDate, locale) })
        : labels.conditionDateUnknown,
      c.notes,
    ]
      .filter(Boolean)
      .join(separator),
    tag: PATIENT_RECORD_CONFIG.conditionStatuses[c.status],
  }));
}

export function toPatientFacts(profile: PatientProfile): PatientFact[] {
  const contact = profile.emergencyContactName
    ? [profile.emergencyContactName, profile.emergencyContactPhone].filter(Boolean).join(separator)
    : labels.notRecorded;
  return [
    { key: "blood", label: labels.bloodGroup, value: profile.bloodGroup ?? labels.notRecorded },
    {
      key: "dob",
      label: labels.dateOfBirth,
      value: profile.dateOfBirth ? formatDayMonthYear(profile.dateOfBirth, locale) : labels.notRecorded,
    },
    { key: "contact", label: labels.emergencyContact, value: contact },
  ];
}

/** Readings typed into the vitals form -> the JSON object string POST /api/vitals expects; null if empty. */
export function toReadingsJson(values: Record<string, string>, fields: VitalField[]): string | null {
  const readings: Record<string, string | number> = {};
  for (const f of fields) {
    const value = values[f.key]?.trim();
    if (!value) continue;
    readings[f.key] = /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : value;
  }
  return Object.keys(readings).length ? JSON.stringify(readings) : null;
}
