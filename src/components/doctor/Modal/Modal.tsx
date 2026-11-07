"use client";

import { useEffect, type ReactNode } from "react";
import { MODAL_CONFIG } from "@/config/doctor/common.config";
import styles from "./Modal.module.scss";

type ModalProps = {
  open: boolean;
  title: string;
  /** Pass a stable callback; Escape and a click outside both call it. */
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
};

/** Centred dialog over a dimmed page. */
export function Modal({ open, title, onClose, wide = false, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={styles.overlay} onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`${styles.dialog} ${wide ? styles.wide : ""}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <button type="button" onClick={onClose} className={styles.close} aria-label={MODAL_CONFIG.closeLabel}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
