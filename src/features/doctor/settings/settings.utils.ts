import type { VitalField } from "@/features/doctor/patient-record/patient-record.types";
import type { ProfileUpdate, StaffProfile } from "@/features/doctor/profile/profile.types";
import { SETTINGS_CONFIG, SETTINGS_FIELDS } from "@/config/doctor/settings.config";
import type { FieldView, SettingsForm, VitalRow } from "./settings.types";

const text = (value: string | number | null) => (value === null ? "" : String(value));

export function toSettingsForm(p: StaffProfile): SettingsForm {
  return {
    fullName: p.fullName,
    specialty: text(p.specialty),
    qualification: text(p.qualification),
    registrationNo: text(p.registrationNo),
    experienceYears: text(p.experienceYears),
    consultationFee: text(p.consultationFee),
    roomNumber: text(p.roomNumber),
    slotDurationMinutes: String(p.slotDurationMinutes),
    phone: text(p.phone),
    email: text(p.email),
    languages: text(p.languages),
  };
}

export function toVitalRows(fields: VitalField[]): VitalRow[] {
  return fields.map((f) => ({ key: f.key, label: f.label, unit: f.unit ?? "" }));
}

/** "SpO₂ level" -> "spo_level": a stable key for a vital typed in by the doctor. */
export function toVitalKey(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

/** The PATCH body. Empty text clears a field; the signature is sent only when a new one was picked. */
export function toProfileUpdate(
  form: SettingsForm,
  vitals: VitalRow[],
  signature: string | null,
  current: StaffProfile,
): ProfileUpdate {
  const optional = (value: string) => value.trim() || null;
  const number = (value: string) => (value.trim() === "" ? null : Number(value));
  const template = vitals
    .filter((v) => v.label.trim())
    .map((v) => ({ key: v.key || toVitalKey(v.label), label: v.label.trim(), ...(v.unit.trim() ? { unit: v.unit.trim() } : {}) }));
  return {
    fullName: form.fullName.trim(),
    specialty: optional(form.specialty),
    qualification: optional(form.qualification),
    registrationNo: optional(form.registrationNo),
    experienceYears: number(form.experienceYears),
    consultationFee: number(form.consultationFee),
    roomNumber: optional(form.roomNumber),
    slotDurationMinutes: Number(form.slotDurationMinutes) || current.slotDurationMinutes,
    phone: optional(form.phone),
    email: optional(form.email),
    languages: optional(form.languages),
    vitalsTemplate: JSON.stringify(template),
    ...(signature ? { digitalSignature: signature } : {}),
  };
}

/** The details form's inputs, in order, with their limits from config. */
export function toFieldViews(): FieldView[] {
  return SETTINGS_FIELDS.map((key) => {
    const f: { label: string; max?: number; required?: boolean; wide?: boolean; type?: string; min?: number; maxValue?: number; step?: string; hint?: string } =
      SETTINGS_CONFIG.fields[key];
    return {
      key,
      label: f.label,
      type: f.type ?? "text",
      required: f.required ?? false,
      wide: f.wide ?? false,
      maxLength: f.max,
      min: f.min,
      max: f.maxValue,
      step: f.step,
      hint: f.hint,
    };
  });
}
