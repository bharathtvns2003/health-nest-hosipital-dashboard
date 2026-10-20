"use client";

import { useEffect } from "react";
import { IconCheck } from "@/components/icons";
import styles from "./Toast.module.scss";

type ToastProps = {
  message: string;
  show: boolean;
  onClose: () => void;
  /** Milliseconds before onClose fires. */
  duration: number;
};

/** Bottom-centre confirmation that closes itself. Pass a stable onClose. */
export function Toast({ message, show, onClose, duration }: ToastProps) {
  useEffect(() => {
    if (!show) return;
    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [show, duration, onClose]);

  return (
    <div role="status" aria-live="polite" className={`${styles.toast} ${show ? styles.visible : ""}`}>
      <div className={styles.body}>
        <span className={styles.check}>
          <IconCheck className={styles.checkIcon} />
        </span>
        {message}
      </div>
    </div>
  );
}
