import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import styles from "./CompletingOverlay.module.scss";

/** Covers the page while completing runs: it issues the prescription and builds reminders (~20s). */
export function CompletingOverlay() {
  const { complete } = CONSULTATION_CONFIG;
  return (
    <div className={styles.overlay} role="status" aria-live="polite">
      <div className={styles.card}>
        <span className={styles.spinner} aria-hidden />
        <h2 className={styles.title}>{complete.progressTitle}</h2>
        <p className={styles.body}>{complete.progressBody}</p>
      </div>
    </div>
  );
}
