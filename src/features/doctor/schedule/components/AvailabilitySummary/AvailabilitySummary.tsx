import { SCHEDULE_CONFIG, SLOT_STATUSES } from "@/config/doctor/schedule.config";
import type { SlotCounts } from "../../schedule.logic";
import styles from "./AvailabilitySummary.module.scss";

export function AvailabilitySummary({ counts }: { counts: SlotCounts }) {
  const { labels, statusLabels } = SCHEDULE_CONFIG;

  return (
    <section className={styles.panel}>
      <h3 className={styles.title}>{labels.summaryTitle}</h3>
      {SLOT_STATUSES.map((status) => (
        <div key={status} className={styles.row}>
          <span className={styles.label}>{statusLabels[status]}</span>
          <span className={`${styles.value} ${styles[status]}`}>{counts[status]}</span>
        </div>
      ))}
    </section>
  );
}
