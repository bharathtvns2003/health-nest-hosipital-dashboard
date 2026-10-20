import { IconCalendar, IconClock } from "@/components/icons";
import { SCHEDULE_CONFIG } from "@/config/doctor/schedule.config";
import type { DayTab, ScheduleDay } from "../../schedule.logic";
import styles from "./SlotGrid.module.scss";

type SlotGridProps = {
  tab: DayTab;
  day: ScheduleDay;
  onToggleSlot: (slot: number) => void;
  onToggleWorkingDay: () => void;
};

/** Slots of one day: toggle the working day, block or re-open slots. */
export function SlotGrid({ tab, day, onToggleSlot, onToggleWorkingDay }: SlotGridProps) {
  const { labels, statusLabels } = SCHEDULE_CONFIG;

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          <IconClock className={styles.titleIcon} /> {tab.weekday}, {tab.label}
        </h3>
        <button
          type="button"
          role="switch"
          aria-checked={day.working}
          onClick={onToggleWorkingDay}
          className={styles.switchButton}
        >
          <span className={`${styles.track} ${day.working ? styles.trackOn : ""}`}>
            <span className={styles.knob} />
          </span>
          {labels.workingDay}
        </button>
      </div>

      {day.working ? (
        <div className={styles.grid}>
          {day.slots.map((slot, i) => (
            <button
              key={slot.time}
              type="button"
              onClick={() => onToggleSlot(i)}
              disabled={slot.status === "booked"}
              className={`${styles.slot} ${styles[slot.status]}`}
            >
              {slot.time}
              <div className={styles.slotStatus}>{statusLabels[slot.status]}</div>
            </button>
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <IconCalendar className={styles.emptyIcon} />
          <p className={styles.emptyText}>{labels.dayOff}</p>
        </div>
      )}
      <p className={styles.tip}>{labels.tip}</p>
    </section>
  );
}
