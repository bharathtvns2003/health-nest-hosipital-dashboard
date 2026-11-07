import { Modal } from "@/components/doctor/Modal/Modal";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import type { CompleteSummary } from "../../consultation.types";
import styles from "./CompleteDialog.module.scss";

type CompleteDialogProps = { open: boolean; summary: CompleteSummary; onCancel: () => void; onConfirm: () => void };

/** A preview of the prescription completing will issue; completing can't be undone. */
export function CompleteDialog({ open, summary, onCancel, onConfirm }: CompleteDialogProps) {
  const { complete } = CONSULTATION_CONFIG;
  return (
    <Modal open={open} title={complete.title} onClose={onCancel}>
      <div className={styles.preview}>
        {summary.sections.map((section) => (
          <section key={section.title} className={styles.section}>
            <h4 className={styles.sectionTitle}>{section.title}</h4>
            <ul className={styles.items}>
              {section.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <p className={styles.followUp}>{summary.followUp}</p>
      </div>
      <p className={styles.warning}>{summary.warning}</p>
      <button type="button" onClick={onConfirm} className={styles.confirm}>
        {complete.confirm}
      </button>
    </Modal>
  );
}
