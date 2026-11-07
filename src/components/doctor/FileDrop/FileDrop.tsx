"use client";

import { useRef, useState, type DragEvent } from "react";
import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { IconDoc, IconTrash, IconUpload } from "@/components/icons";
import { FILE_UPLOAD_CONFIG } from "@/config/doctor/common.config";
import { addFiles, toKilobytes } from "@/utils/file.utils";
import { fillTemplate } from "@/utils/string.utils";
import styles from "./FileDrop.module.scss";

type FileDropProps = {
  files: File[];
  onChange: (files: File[]) => void;
  /** The consultation and lab-report uploads take 1 to 5 files. */
  maxFiles?: number;
  disabled?: boolean;
};

/** Picks PDF / JPG / PNG files within the backend's limits, by drop or file dialog. */
export function FileDrop({ files, onChange, maxFiles = FILE_UPLOAD_CONFIG.maxFiles, disabled = false }: FileDropProps) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { labels, accept } = FILE_UPLOAD_CONFIG;

  const add = (list: FileList | null) => {
    if (!list) return;
    const result = addFiles(files, Array.from(list), maxFiles);
    setError(result.error);
    if (result.files) onChange(result.files);
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) add(event.dataTransfer.files);
  };

  return (
    <div className={styles.wrap}>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple
        className={styles.input}
        onChange={(event) => {
          add(event.target.files);
          event.target.value = "";
        }}
      />
      {files.length > 0 && (
        <ul className={styles.list}>
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className={styles.file}>
              <IconDoc className={styles.fileIcon} aria-hidden />
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.fileSize}>{fillTemplate(labels.size, { kb: toKilobytes(file.size) })}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => onChange(files.filter((_, j) => j !== i))}
                  className={styles.remove}
                  aria-label={fillTemplate(labels.remove, { name: file.name })}
                >
                  <IconTrash className={styles.removeIcon} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {files.length < maxFiles && !disabled && (
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`${styles.zone} ${dragging ? styles.dragging : ""}`}
        >
          <IconUpload className={styles.zoneIcon} aria-hidden />
          <span className={styles.zoneTitle}>{labels.drop}</span>
          <span className={styles.zoneHint}>{fillTemplate(labels.hint, { max: maxFiles })}</span>
        </button>
      )}
      <ErrorMessage message={error} className={styles.error} />
    </div>
  );
}
