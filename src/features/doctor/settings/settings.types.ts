import type { SETTINGS_FIELDS } from "@/config/doctor/settings.config";

export type SettingsField = (typeof SETTINGS_FIELDS)[number];

/** The form as typed: every field is text until it is saved. */
export type SettingsForm = Record<SettingsField, string>;

/** A vitals template row being edited. */
export type VitalRow = { key: string; label: string; unit: string };

/** One input of the details form, with every rule spelled out. */
export type FieldView = {
  key: SettingsField;
  label: string;
  type: string;
  required: boolean;
  wide: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: string;
  hint?: string;
};
