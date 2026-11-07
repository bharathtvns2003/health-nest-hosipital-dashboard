"use client";

import { useState, type FormEvent } from "react";
import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { Modal } from "@/components/doctor/Modal/Modal";
import {
  ALLERGEN_TYPES,
  ALLERGY_SEVERITIES,
  PATIENT_RECORD_CONFIG,
} from "@/config/doctor/patient-record.config";
import type { AllergenType, AllergyRequest, AllergySeverity } from "../../patient-record.types";
import styles from "./AllergyForm.module.scss";

type AllergyFormProps = {
  isSaving: boolean;
  error: string | null;
  onSave: (body: AllergyRequest) => void;
  onClose: () => void;
};

/** Dialog for an allergy found during the visit; it is saved under the doctor's name. */
export function AllergyForm({ isSaving, error, onSave, onClose }: AllergyFormProps) {
  const { allergyForm: labels, allergenTypes, severities } = PATIENT_RECORD_CONFIG;
  const [name, setName] = useState("");
  const [type, setType] = useState<AllergenType>("DRUG");
  const [severity, setSeverity] = useState<AllergySeverity | "">("");
  const [reaction, setReaction] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave({
      allergenName: name.trim(),
      allergenType: type,
      // Required in the form: an allergy without severity can't be weighed when prescribing.
      ...(severity ? { severity } : {}),
      ...(reaction.trim() ? { reaction: reaction.trim() } : {}),
    });
  };

  return (
    <Modal open title={labels.title} onClose={onClose}>
      <form onSubmit={submit} className={styles.form}>
        <p className={styles.note}>{labels.note}</p>
        <label className={styles.field}>
          <span className={styles.label}>{labels.name}</span>
          <input
            required
            maxLength={labels.nameMax}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={labels.namePlaceholder}
            className={styles.input}
          />
        </label>
        <div className={styles.row}>
          <label className={styles.field}>
            <span className={styles.label}>{labels.type}</span>
            <select value={type} onChange={(e) => setType(e.target.value as AllergenType)} className={styles.input}>
              {ALLERGEN_TYPES.map((t) => (
                <option key={t} value={t}>
                  {allergenTypes[t]}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{labels.severity}</span>
            <select
              required
              value={severity}
              onChange={(e) => setSeverity(e.target.value as AllergySeverity | "")}
              className={styles.input}
            >
              <option value="" disabled>
                {labels.severityUnset}
              </option>
              {ALLERGY_SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {severities[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className={styles.field}>
          <span className={styles.label}>{labels.reaction}</span>
          <input
            maxLength={labels.reactionMax}
            value={reaction}
            onChange={(e) => setReaction(e.target.value)}
            placeholder={labels.reactionPlaceholder}
            className={styles.input}
          />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" disabled={isSaving || !name.trim() || !severity} className={styles.submit}>
          {isSaving ? labels.saving : labels.save}
        </button>
      </form>
    </Modal>
  );
}
