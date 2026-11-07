import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { CONSULTATION_CONFIG, DURATION_UNITS, FREQUENCY_CODES, NO_DURATION_CODES } from "@/config/doctor/consultation.config";
import type {
  Allergy,
  PatientProfile,
  Prescription,
  VitalField,
} from "@/features/doctor/patient-record/patient-record.types";
import type { StaffProfile } from "@/features/doctor/profile/profile.types";
import { ageOn, formatClock, formatDayMonthYear } from "@/utils/date.utils";
import { filterByQuery, fillTemplate } from "@/utils/string.utils";
import type {
  ChipItem,
  CompletedView,
  CompleteResult,
  CompleteSummary,
  Consultation,
  ConsultationState,
  Diagnosis,
  FrequencyCode,
  MedicineDraft,
  MedicineInput,
  MedicineMaster,
  MedicineOption,
  OrderedInvestigation,
} from "./consultation.types";

const { labels, frequencyLabels, complete } = CONSULTATION_CONFIG;
const { separator } = DOCTOR_COMMON_CONFIG;

export const EMPTY_DRAFT: MedicineDraft = {
  medicineId: null,
  medicineName: "",
  genericName: null,
  strength: null,
  form: null,
  route: null,
  frequencyCode: "",
  frequencyLabel: null,
  durationValue: null,
  durationUnit: "days",
  timing: null,
  isSos: false,
  instructions: null,
};

export function isFrequencyCode(code: string): code is FrequencyCode {
  return (FREQUENCY_CODES as readonly string[]).includes(code);
}

export function frequencyLabel(code: string): string {
  return isFrequencyCode(code) ? frequencyLabels[code] : code;
}

/** SOS and STAT medicines carry no reminders, so they need no duration (contract §9). */
export function needsDuration(code: string, isSos: boolean): boolean {
  return !isSos && !(NO_DURATION_CODES as readonly string[]).includes(code);
}

/** A draft can be added once it has a name, a frequency and (when reminders apply) a duration. */
export function canAddDraft(draft: MedicineDraft): boolean {
  if (!draft.medicineName.trim() || !draft.frequencyCode) return false;
  return !needsDuration(draft.frequencyCode, draft.isSos) || Boolean(draft.durationValue && draft.durationValue > 0);
}

/** The POST body: the duration is dropped when the frequency carries no reminders. */
export function toMedicineBody(draft: MedicineDraft, sortOrder: number): MedicineInput {
  const withDuration = needsDuration(draft.frequencyCode, draft.isSos);
  return {
    ...draft,
    medicineName: draft.medicineName.trim(),
    frequencyLabel: frequencyLabel(draft.frequencyCode),
    durationValue: withDuration ? draft.durationValue : null,
    durationUnit: withDuration ? draft.durationUnit : null,
    instructions: draft.instructions?.trim() || null,
    sortOrder,
  };
}

/** A saved medicine's change as PUT expects it: the catalogue link is only sent on POST. */
export function toMedicinePatch(change: Partial<MedicineDraft>): Partial<MedicineInput> {
  return Object.fromEntries(Object.entries(change).filter(([key]) => key !== "medicineId")) as Partial<MedicineInput>;
}

/** Fills a draft from a catalogue pick; a typed name clears the catalogue link. */
export function draftFromPick(name: string, master: MedicineMaster | null): Partial<MedicineDraft> {
  return {
    medicineName: name,
    medicineId: master?.medicineMasterId ?? null,
    genericName: master?.genericName ?? null,
    form: master?.form ?? null,
    route: master?.commonRoutes[0] ?? null,
    ...(master?.commonStrengths[0] ? { strength: master.commonStrengths[0] } : {}),
  };
}

export function strengthsFor(master: MedicineMaster | null): readonly string[] {
  return master?.commonStrengths.length ? master.commonStrengths : CONSULTATION_CONFIG.commonStrengths;
}

/**
 * Options under the medicine box: catalogue matches first, then the local
 * fallback list (the catalogue starts empty), then "use what I typed".
 * While the catalogue answer is pending (`isSettled` false) only the typed name is offered,
 * so the list doesn't jump from fallback names to catalogue matches.
 */
export function toMedicineOptions(query: string, results: MedicineMaster[], isSettled: boolean): MedicineOption[] {
  const typed = query.trim();
  if (typed.length < CONSULTATION_CONFIG.medicineSearch.minLength) return [];
  const fromCatalogue = results.map((m) => ({
    key: m.medicineMasterId,
    name: m.brandName,
    label: fillTemplate(CONSULTATION_CONFIG.medicineOption, { brand: m.brandName, generic: m.genericName }),
    meta: fillTemplate(CONSULTATION_CONFIG.medicineOptionMeta, {
      form: m.form ?? "",
      strengths: m.commonStrengths.join(", "),
    }),
    master: m,
  }));
  const fallback =
    isSettled && results.length === 0
      ? filterByQuery(CONSULTATION_CONFIG.fallbackDrugs, typed)
          .slice(0, 6)
          .map((name) => ({ key: `local-${name}`, name, label: name, meta: "", master: null }))
      : [];
  const known = [...fromCatalogue, ...fallback].some((o) => o.name.toLowerCase() === typed.toLowerCase());
  const own = known
    ? []
    : [{ key: "typed", name: typed, label: fillTemplate(CONSULTATION_CONFIG.useTyped, { name: typed }), meta: "", master: null }];
  return [...fromCatalogue, ...fallback, ...own];
}

/** The line under the medicine options: searching, nothing in the catalogue, or the search failed. */
export function toMedicineSearchNote(query: string, search: ConsultationState["medicineSearch"]): string | null {
  const typed = query.trim();
  const { minLength } = CONSULTATION_CONFIG.medicineSearch;
  const notes = CONSULTATION_CONFIG.medicineSearchNotes;
  if (typed.length < minLength) return null;
  if (search.query !== typed || search.status === "loading") return notes.searching;
  if (search.status === "failed") return notes.failed;
  return search.results.length === 0 ? notes.noMatches : null;
}

export function toDiagnosisChips(diagnoses: Diagnosis[]): ChipItem[] {
  return diagnoses.map((d) => ({ key: d.diagnosisId, label: d.diagnosisName, meta: d.icdCode }));
}

export function toInvestigationChips(investigations: OrderedInvestigation[]): ChipItem[] {
  return investigations.map((i) => ({ key: i.investigationId, label: i.investigationName, meta: null }));
}

/** The ICD-10 code for a diagnosis picked from the list; none for a typed one. */
export function icdFor(name: string): string | undefined {
  return CONSULTATION_CONFIG.diagnoses.find((d) => d.name === name)?.icd;
}

/** "28 / M" */
export function toAgeSex(profile: PatientProfile, today: string | null): string {
  const age = today ? ageOn(profile.dateOfBirth, today) : null;
  const sex = profile.gender ? DOCTOR_COMMON_CONFIG.genderShort[profile.gender] : DOCTOR_COMMON_CONFIG.unknownGender;
  return fillTemplate(labels.ageSexValue, { age: age ?? DOCTOR_COMMON_CONFIG.unknownGender, sex });
}

/** "BP 128/82 · Pulse 72 · SpO₂ 98" from the latest reading, in the doctor's template order. */
export function toVitalsLine(readings: Record<string, string | number>, fields: VitalField[]): string | null {
  const parts = fields
    .filter((f) => readings[f.key] !== undefined)
    .map((f) => fillTemplate(labels.vitalsItem, { label: f.label, value: readings[f.key] }));
  return parts.length ? parts.join(separator) : null;
}


type MedicineLineInput = Pick<
  MedicineInput,
  "medicineName" | "strength" | "frequencyCode" | "durationValue" | "durationUnit" | "timing" | "isSos" | "instructions"
>;

/** One medicine as the prescription reads: "Telma 20 mg · 1-0-0 (Morning) · 30 days · After food". */
export function toMedicineLine(m: MedicineLineInput): string {
  const duration =
    needsDuration(m.frequencyCode, m.isSos) && m.durationValue
      ? fillTemplate(labels.durationValue, { value: m.durationValue, unit: m.durationUnit ?? DURATION_UNITS[0] })
      : null;
  return [
    [m.medicineName, m.strength].filter(Boolean).join(" "),
    m.frequencyCode ? frequencyLabel(m.frequencyCode) : null,
    duration,
    m.isSos ? labels.sos : null,
    m.timing,
    m.instructions,
  ]
    .filter(Boolean)
    .join(separator);
}

/** The prescription as it will be issued: what the doctor checks before completing. */
export function toCompleteSummary(
  consultation: Consultation,
  medicines: MedicineLineInput[],
  handwritten: boolean,
  followUp: string,
): CompleteSummary {
  const { sections } = complete;
  const list = (title: string, items: string[]) => ({ title, items: items.length ? items : [complete.sectionNone] });
  const advice = consultation.advice?.trim();
  return {
    sections: [
      list(
        sections.diagnoses,
        consultation.diagnoses.map((d) =>
          d.icdCode ? fillTemplate(labels.diagnosisLine, { name: d.diagnosisName, icd: d.icdCode }) : d.diagnosisName,
        ),
      ),
      {
        title: sections.medicines,
        items: handwritten ? [complete.handwritten] : medicines.length ? medicines.map(toMedicineLine) : [complete.none],
      },
      list(sections.tests, consultation.investigations.map((i) => i.investigationName)),
      ...(advice ? [{ title: sections.advice, items: [advice] }] : []),
    ],
    followUp: followUp
      ? fillTemplate(complete.followUp, { date: formatDayMonthYear(followUp, CONSULTATION_CONFIG.locale) })
      : complete.noFollowUp,
    warning: complete.warning,
  };
}

export function toCompletedView(consultation: Consultation, result: CompleteResult | null): CompletedView {
  const seconds = result?.durationSeconds ?? consultation.durationSeconds ?? 0;
  const count = result?.medicinesCount ?? 0;
  const lines = [
    result?.prescriptionId ? complete.issued : null,
    count === 1 ? complete.reminders.one : count > 1 ? fillTemplate(complete.reminders.other, { count }) : null,
  ];
  return {
    title: consultation.status === "CANCELLED" ? complete.cancelledTitle : complete.doneTitle,
    duration: fillTemplate(complete.duration, { time: formatClock(seconds) }),
    lines: lines.filter((line): line is string => line !== null),
  };
}

const singular = (word: string) => word.trim().toLowerCase().replace(/s$/, "");

/**
 * The patient's allergies this medicine may trigger: its name or generic matches the allergen,
 * or a common drug of the allergen's class (CONSULTATION_CONFIG.allergy.related). Name match only.
 */
export function toAllergyWarning(
  medicine: { medicineName: string; genericName?: string | null },
  allergies: Allergy[],
): string | null {
  if (!medicine.medicineName.trim()) return null;
  const text = `${medicine.medicineName} ${medicine.genericName ?? ""}`.toLowerCase();
  const related: Partial<Record<string, readonly string[]>> = CONSULTATION_CONFIG.allergy.related;
  const hits = allergies.filter((a) => {
    const allergen = singular(a.allergenName);
    if (!a.isActive || allergen.length < 3) return false;
    return text.includes(allergen) || (related[allergen] ?? []).some((drug) => text.includes(drug));
  });
  return hits.length
    ? fillTemplate(CONSULTATION_CONFIG.allergy.warning, { allergens: hits.map((a) => a.allergenName).join(", ") })
    : null;
}

/** "Chest tightness for 3 days" -> "3 days": a duration the patient already wrote, offered for "Since". */
export function sinceFromComplaint(complaint: string): string | null {
  const match = complaint.match(/(\d+)\s*(hour|day|week|month|year)s?\b/i);
  if (!match) return null;
  const unit = match[2].toLowerCase();
  return `${match[1]} ${match[1] === "1" ? unit : `${unit}s`}`;
}

/** This doctor's most recent written prescription for the patient, other than this visit's. */
export function toLastPrescription(prescriptions: Prescription[], consultationId: string): Prescription | null {
  return (
    prescriptions
      .filter((p) => p.source === "DOCTOR_WRITTEN" && p.consultationId !== consultationId && p.medicines.length > 0)
      .sort((a, b) => b.issuedDate.localeCompare(a.issuedDate))[0] ?? null
  );
}

/**
 * A past prescription as pad medicines. Ones whose cadence has no pad code are listed in `skipped`
 * for the doctor to add by hand rather than guessed.
 */
export function toRepeatBodies(prescription: Prescription, firstOrder: number): { bodies: MedicineInput[]; skipped: string[] } {
  const codes: Partial<Record<string, Partial<Record<number, string>>>> = CONSULTATION_CONFIG.repeatFrequency;
  const timings: Partial<Record<string, string>> = CONSULTATION_CONFIG.repeatTiming;
  const bodies: MedicineInput[] = [];
  const skipped: string[] = [];
  for (const m of prescription.medicines) {
    const code = codes[m.frequencyType ?? ""]?.[m.frequency ?? 0];
    if (!code) {
      skipped.push(m.medicineName);
      continue;
    }
    bodies.push({
      ...EMPTY_DRAFT,
      medicineName: m.medicineName,
      strength: m.dosage,
      frequencyCode: code,
      frequencyLabel: frequencyLabel(code),
      durationValue: m.durationDays,
      durationUnit: m.durationDays ? DURATION_UNITS[0] : null,
      timing: timings[m.mealTiming ?? ""] ?? null,
      instructions: m.instructions,
      sortOrder: firstOrder + bodies.length,
    });
  }
  return { bodies, skipped };
}

/** The pad's letterhead from the doctor's profile at the acting facility. */
export function toLetterhead(doctor: StaffProfile | null, facilityName: string) {
  const meta = [
    doctor?.qualification,
    doctor?.specialty,
    doctor?.registrationNo ? fillTemplate(labels.registration, { number: doctor.registrationNo }) : null,
  ];
  const footer = [
    fillTemplate(labels.padFooter, { facility: facilityName }),
    doctor?.roomNumber ? fillTemplate(labels.room, { room: doctor.roomNumber }) : null,
  ];
  return {
    name: doctor?.fullName ?? "",
    meta: meta.filter(Boolean).join(separator),
    signatureMeta: [doctor?.specialty, meta[2]].filter(Boolean).join(separator),
    footer: footer.filter(Boolean).join(separator),
  };
}
