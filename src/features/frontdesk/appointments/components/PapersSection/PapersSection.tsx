import type { ChangeEvent } from "react";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { IconUpload } from "@/components/icons";
import { Pill } from "@/components/Pill/Pill";
import { APPOINTMENTS_CONFIG } from "@/config/frontdesk/appointments.config";
import { FILE_UPLOAD_CONFIG } from "@/config/upload.config";
import type { OrderedTest, UploadKind } from "../../appointments.types";
import { toReportsLabel } from "../../appointments.utils";
import styles from "./PapersSection.module.scss";

type PapersSectionProps = {
  canUploadPast: boolean;
  canUploadPrescription: boolean;
  /** Null before the visit reaches the doctor. */
  tests: { isLoading: boolean; error: string | null; tests: OrderedTest[] } | null;
  isUploading: boolean;
  /** Files refused before sending (type, size or count). */
  uploadError: string | null;
  onUpload: (kind: UploadKind, files: File[], investigationId?: string) => void;
};

type FileButtonProps = { label: string; disabled: boolean; onFiles: (files: File[]) => void };

/** A button that opens the file picker (PDF, JPEG or PNG, several at once). */
function FileButton({ label, disabled, onFiles }: FileButtonProps) {
  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    // Cleared so picking the same file again still fires.
    event.target.value = "";
    if (files.length > 0) onFiles(files);
  };
  return (
    <label className={`${styles.fileButton} ${disabled ? styles.disabled : ""}`}>
      <IconUpload className={styles.icon} aria-hidden />
      {label}
      <input type="file" className={styles.fileInput} accept={FILE_UPLOAD_CONFIG.accept} multiple disabled={disabled} onChange={pick} />
    </label>
  );
}

/** The desk's papers: old prescriptions, the visit's paper prescription and reports for ordered tests. */
export function PapersSection({ canUploadPast, canUploadPrescription, tests, isUploading, uploadError, onUpload }: PapersSectionProps) {
  const labels = APPOINTMENTS_CONFIG.papers;
  if (!canUploadPast && !canUploadPrescription && !tests) return null;

  return (
    <div className={styles.section}>
      <h3 className={styles.title}>{labels.title}</h3>
      <ErrorMessage message={uploadError} />
      {isUploading && (
        <p className={styles.hint} aria-live="polite">
          {labels.uploading}
        </p>
      )}

      {canUploadPast && (
        <div className={styles.item}>
          <div className={styles.text}>
            <span className={styles.name}>{labels.past}</span>
            <span className={styles.hint}>{labels.pastHint}</span>
          </div>
          <FileButton label={labels.pastButton} disabled={isUploading} onFiles={(files) => onUpload("pastPrescriptions", files)} />
        </div>
      )}

      {canUploadPrescription && (
        <div className={styles.item}>
          <div className={styles.text}>
            <span className={styles.name}>{labels.prescription}</span>
            <span className={styles.hint}>{labels.prescriptionHint}</span>
          </div>
          <div className={styles.buttons}>
            <FileButton label={labels.upload} disabled={isUploading} onFiles={(files) => onUpload("prescription", files)} />
            <FileButton label={labels.replace} disabled={isUploading} onFiles={(files) => onUpload("replacePrescription", files)} />
          </div>
        </div>
      )}

      {tests && (
        <div className={styles.tests}>
          <span className={styles.name}>{labels.tests}</span>
          <ErrorMessage message={tests.error} />
          {tests.isLoading ? (
            <p className={styles.hint}>{labels.testsLoading}</p>
          ) : tests.tests.length === 0 && !tests.error ? (
            <p className={styles.hint}>{labels.noTests}</p>
          ) : (
            <ul className={styles.testList}>
              {tests.tests.map((test) => (
                <li key={test.investigationId} className={styles.item}>
                  <div className={styles.text}>
                    <span className={styles.name}>{test.name}</span>
                    <span className={styles.hint}>{toReportsLabel(test.reportsUploaded)}</span>
                  </div>
                  <Pill tone={test.status === "RESULT_UPLOADED" ? "good" : "warn"}>{labels.testStatuses[test.status]}</Pill>
                  <FileButton
                    label={labels.attachReport}
                    disabled={isUploading}
                    onFiles={(files) => onUpload("labReport", files, test.investigationId)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
