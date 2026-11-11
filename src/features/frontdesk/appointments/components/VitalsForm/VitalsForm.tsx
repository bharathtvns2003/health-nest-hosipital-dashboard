"use client";

import { useId, useState, type FormEvent } from "react";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { APPOINTMENTS_CONFIG } from "@/config/frontdesk/appointments.config";
import type { RecordedVitalsView, VitalFieldView } from "../../appointments.types";
import { toVitalErrors } from "../../appointments.utils";
import styles from "./VitalsForm.module.scss";

type VitalsFormProps = {
  /** The doctor's vitals template, or the desk's usual four. */
  fields: VitalFieldView[];
  /** What is already recorded for this visit, newest first. */
  recorded: RecordedVitalsView[];
  isLoadingRecorded: boolean;
  /** False once the visit has ended: the recorded list stays, the form goes. */
  canRecord: boolean;
  isSaving: boolean;
  onSave: (values: Record<string, string>) => void;
};

/** The visit's recorded vitals, and one input per vital the doctor wants, checked before it is sent. */
export function VitalsForm({ fields, recorded, isLoadingRecorded, canRecord, isSaving, onSave }: VitalsFormProps) {
  const labels = APPOINTMENTS_CONFIG.details;
  const errorId = useId();
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const hasValue = Object.values(values).some((v) => v.trim() !== "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = toVitalErrors(values, fields);
    setErrors(found);
    if (found.length === 0) onSave(values);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.recorded}>
        <span className={styles.recordedTitle}>{labels.vitalsRecorded}</span>
        {isLoadingRecorded ? null : recorded.length === 0 ? (
          <p className={styles.none}>{labels.vitalsNone}</p>
        ) : (
          <ul className={styles.readings}>
            {recorded.map((r) => (
              <li key={r.vitalId} className={styles.reading}>
                <span className={styles.time}>{r.time}</span>
                <span>{r.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {canRecord && (
        <form onSubmit={submit} className={styles.form} noValidate>
          <div className={styles.grid}>
            {fields.map((field) => (
              <label key={field.key} className={styles.field}>
                <span className={styles.label}>
                  {field.label} {field.unit && <span className={styles.unit}>{field.unit}</span>}
                </span>
                <input
                  className={styles.input}
                  inputMode={field.isNumber ? "decimal" : "text"}
                  placeholder={field.placeholder}
                  aria-invalid={errors.length > 0 || undefined}
                  aria-describedby={errors.length > 0 ? errorId : undefined}
                  value={values[field.key] ?? ""}
                  onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <span id={errorId}>
            <ErrorMessage message={errors.length > 0 ? errors.join(" ") : null} />
          </span>
          <button type="submit" className={styles.save} disabled={isSaving || !hasValue}>
            {isSaving ? labels.savingVitals : labels.saveVitals}
          </button>
        </form>
      )}
    </div>
  );
}
