"use client";

import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Modal } from "@/components/Modal/Modal";
import styles from "./ConfirmDialog.module.scss";

type ConfirmDialogProps = {
  title: string;
  body: string;
  confirmLabel: string;
  busyLabel: string;
  cancelLabel: string;
  isBusy: boolean;
  error: string | null;
  /** Pass a stable callback (Modal). */
  onCancel: () => void;
  onConfirm: () => void;
};

/** Asks before a change that can't be undone from the same screen (suspend, remove). */
export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  busyLabel,
  cancelLabel,
  isBusy,
  error,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal open title={title} onClose={onCancel}>
      <p className={styles.body}>{body}</p>
      <ErrorMessage message={error} className={styles.error} />
      <div className={styles.actions}>
        <button type="button" className={styles.cancel} onClick={onCancel} disabled={isBusy}>
          {cancelLabel}
        </button>
        <button type="button" className={styles.confirm} onClick={onConfirm} disabled={isBusy}>
          {isBusy ? busyLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
