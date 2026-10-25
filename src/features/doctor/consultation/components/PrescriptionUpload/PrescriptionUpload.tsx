"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { IconCheck, IconDoc, IconTrash, IconUpload } from "@/components/icons";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { fillTemplate } from "@/utils/string.utils";
import { validateUpload, type OfflinePrescription } from "../../consultation.logic";
import styles from "./PrescriptionUpload.module.scss";

type PrescriptionUploadProps = {
  onUpload: (file: OfflinePrescription) => void;
  onRemove: () => void;
};

type Attached = { file: File; previewUrl?: string };

/** Drop zone for a photo/scan of a handwritten prescription. */
export function PrescriptionUpload({ onUpload, onRemove }: PrescriptionUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [attached, setAttached] = useState<Attached | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { upload } = CONSULTATION_CONFIG;

  // Free the image preview when it is replaced or the page closes.
  useEffect(() => {
    const url = attached?.previewUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [attached]);

  function attach(file: File) {
    const problem = validateUpload(file);
    setError(problem);
    if (problem) return;
    const previewUrl = file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined;
    setAttached({ file, previewUrl });
    onUpload({ name: file.name, size: file.size, type: file.type });
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) attach(file);
  }

  function remove() {
    setAttached(null);
    setError(null);
    onRemove();
  }

  if (attached) {
    return (
      <div className={styles.attached}>
        {attached.previewUrl ? (
          // Local blob preview; next/image can't optimise object URLs.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={attached.previewUrl} alt={upload.previewAlt} className={styles.preview} />
        ) : (
          <span className={styles.preview}>
            <IconDoc className={styles.docIcon} />
          </span>
        )}
        <div className={styles.fileText}>
          <div className={styles.fileName}>
            <IconCheck className={styles.checkIcon} />
            <span>{attached.file.name}</span>
          </div>
          <div className={styles.fileMeta}>
            {fillTemplate(upload.fileMeta, { size: Math.round(attached.file.size / 1024) })}
          </div>
          <button type="button" onClick={remove} className={styles.remove}>
            <IconTrash className={styles.removeIcon} /> {upload.remove}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <input
        ref={inputRef}
        type="file"
        accept={upload.accept}
        className={styles.input}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) attach(file);
          e.target.value = "";
        }}
      />
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`${styles.drop} ${dragging ? styles.dragging : ""}`}
      >
        <IconUpload className={styles.uploadIcon} />
        <div className={styles.prompt}>{upload.prompt}</div>
        <div className={styles.hint}>{fillTemplate(upload.hint, { maxMb: upload.maxMb })}</div>
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
