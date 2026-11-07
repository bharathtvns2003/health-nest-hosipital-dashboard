import { SCHEDULE_CONFIG, SLOT_STATUSES } from "@/config/doctor/schedule.config";
import type { DaySchedule, SlotStatus } from "../../schedule.types";
import styles from "./AvailabilitySummary.module.scss";

const COUNT_OF: Record<SlotStatus, keyof DaySchedule["summary"]> = {
  AVAILABLE: "available",
  BOOKED: "booked",
  BLOCKED: "blocked",
};

/** Open / booked / blocked slot counts for the day, as the backend totals them. */
export function AvailabilitySummary({ summary }: { summary: DaySchedule["summary"] | null }) {
  const { day, statusLabels } = SCHEDULE_CONFIG;

  return (
    <section className={styles.panel}>
      <h3 className={styles.title}>{day.summaryTitle}</h3>
      {SLOT_STATUSES.map((status) => (
        <div key={status} className={styles.row}>
          <span className={styles.label}>{statusLabels[status]}</span>
          <span className={`${styles.value} ${styles[COUNT_OF[status]]}`}>{summary ? summary[COUNT_OF[status]] : 0}</span>
        </div>
      ))}
    </section>
  );
}
