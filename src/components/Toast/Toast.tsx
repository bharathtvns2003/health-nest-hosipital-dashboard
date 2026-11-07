"use client";

import { useEffect, useState } from "react";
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
  // Keep the last message while the toast fades out; callers often clear it on close.
  const [shown, setShown] = useState(message);
  if (message && message !== shown) setShown(message);

  useEffect(() => {
    if (!show) return;
    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [show, duration, onClose]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={!show}
      className={`${styles.toast} ${show ? styles.visible : ""}`}
    >
      <div className={styles.body}>
        <span className={styles.check}>
          <IconCheck className={styles.checkIcon} />
        </span>
        {message || shown}
      </div>
    </div>
  );
}
