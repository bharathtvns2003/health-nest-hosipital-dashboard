"use client";

import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { SectionCard } from "@/components/doctor/SectionCard/SectionCard";
import { Toast } from "@/components/Toast/Toast";
import { SETTINGS_CONFIG } from "@/config/doctor/settings.config";
import { SignatureUpload } from "./components/SignatureUpload/SignatureUpload";
import { VitalsEditor } from "./components/VitalsEditor/VitalsEditor";
import { useSettings } from "./settings.hooks";
import styles from "./Settings.module.scss";

/** The signed-in doctor's own profile at the acting facility. */
export function Settings() {
  const s = useSettings();
  const { title, labels, toastDurationMs } = SETTINGS_CONFIG;

  return (
    <>
      <DoctorHeader title={title} />
      <div className={styles.page}>
        {!s.form ? (
          <p className={styles.message}>{labels.loading}</p>
        ) : (
          <form
            className={styles.grid}
            onSubmit={(e) => {
              e.preventDefault();
              s.onSubmit();
            }}
          >
            <SectionCard title={labels.details} subtitle={labels.detailsSubtitle}>
              <div className={styles.fields}>
                {s.fieldViews.map((field) => (
                  <label key={field.key} className={`${styles.field} ${field.wide ? styles.wide : ""}`}>
                    <span className={styles.label}>{field.label}</span>
                    <input
                      type={field.type}
                      required={field.required}
                      maxLength={field.maxLength}
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={s.form?.[field.key] ?? ""}
                      onChange={(e) => s.onField(field.key, e.target.value)}
                      className={styles.input}
                    />
                    {field.hint && <span className={styles.hint}>{field.hint}</span>}
                  </label>
                ))}
              </div>
              <p className={styles.note}>{labels.managedByAdmin}</p>
            </SectionCard>

            <div className={styles.side}>
              <SectionCard title={labels.vitals} subtitle={labels.vitalsSubtitle}>
                <VitalsEditor rows={s.vitals} onChange={s.onVitalChange} onAdd={s.onAddVital} onRemove={s.onRemoveVital} />
              </SectionCard>
              <SectionCard title={labels.signature} subtitle={labels.signatureSubtitle}>
                <SignatureUpload value={s.signature} onChange={s.onSignature} />
              </SectionCard>
              <ErrorMessage message={s.error} />
              <button type="submit" disabled={s.isSaving} className={styles.save}>
                {s.isSaving ? labels.saving : labels.save}
              </button>
            </div>
          </form>
        )}
      </div>
      <Toast message={labels.saved} show={s.showSaved} onClose={s.onDismissSaved} duration={toastDurationMs} />
    </>
  );
}
