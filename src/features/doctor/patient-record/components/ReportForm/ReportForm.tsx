"use client";

import { useState } from "react";
import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { FileDrop } from "@/components/doctor/FileDrop/FileDrop";
import { Modal } from "@/components/doctor/Modal/Modal";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import { fillTemplate } from "@/utils/string.utils";
import styles from "./ReportForm.module.scss";

type ReportFormProps = {
  testName: string;
  isSaving: boolean;
  error: string | null;
  onUpload: (files: File[]) => void;
  onClose: () => void;
};

/** Dialog to attach report pages (1–5 files) to a test this doctor ordered. */
export function ReportForm({ testName, isSaving, error, onUpload, onClose }: ReportFormProps) {
  const { reportForm: labels } = PATIENT_RECORD_CONFIG;
  const [files, setFiles] = useState<File[]>([]);

  return (
    <Modal open title={fillTemplate(labels.title, { name: testName })} onClose={onClose}>
      <p className={styles.note}>{labels.note}</p>
      <FileDrop files={files} onChange={setFiles} disabled={isSaving} />
      <ErrorMessage message={error} className={styles.error} />
      <button
        type="button"
        disabled={files.length === 0 || isSaving}
        onClick={() => onUpload(files)}
        className={styles.submit}
      >
        {isSaving ? labels.uploading : fillTemplate(labels.upload, { count: files.length })}
      </button>
    </Modal>
  );
}
