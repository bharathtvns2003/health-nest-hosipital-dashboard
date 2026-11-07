"use client";

import { useState, type FormEvent } from "react";
import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { Modal } from "@/components/doctor/Modal/Modal";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import type { VitalField } from "../../patient-record.types";
import styles from "./VitalsForm.module.scss";

type VitalsFormProps = {
  fields: VitalField[];
  /** For a visit: saving also refreshes that visit's Mitra summary. */
  forVisit: boolean;
  isSaving: boolean;
  error: string | null;
  onSave: (values: Record<string, string>) => void;
  onClose: () => void;
};

/** Dialog with one input per vital in the doctor's template. */
export function VitalsForm({ fields, forVisit, isSaving, error, onSave, onClose }: VitalsFormProps) {
  const { vitalsForm: labels, bpKey } = PATIENT_RECORD_CONFIG;
  const [values, setValues] = useState<Record<string, string>>({});
  const hasValue = Object.values(values).some((v) => v.trim() !== "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave(values);
  };

  return (
    <Modal open title={labels.title} onClose={onClose}>
      <form onSubmit={submit} className={styles.form}>
        <div className={styles.grid}>
          {fields.map((field) => (
            <label key={field.key} className={styles.field}>
              <span className={styles.label}>
                {field.label} {field.unit && <span className={styles.unit}>{field.unit}</span>}
              </span>
              <input
                value={values[field.key] ?? ""}
                onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                placeholder={field.key === bpKey ? labels.bpPlaceholder : undefined}
                className={styles.input}
              />
            </label>
          ))}
        </div>
        <p className={styles.note}>
          {labels.note} {forVisit && labels.visitNote}
        </p>
        <ErrorMessage message={error} />
        <button type="submit" disabled={isSaving || !hasValue} className={styles.submit}>
          {isSaving ? labels.saving : labels.save}
        </button>
      </form>
    </Modal>
  );
}
