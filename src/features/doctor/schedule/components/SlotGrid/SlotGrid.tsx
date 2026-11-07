import { IconBack, IconCalendar, IconChevron, IconClock } from "@/components/icons";
import { SCHEDULE_CONFIG } from "@/config/doctor/schedule.config";
import type { SlotView } from "../../schedule.types";
import styles from "./SlotGrid.module.scss";

type SlotGridProps = {
  title: string;
  date: string;
  isToday: boolean;
  isPast: boolean;
  isLoading: boolean;
  isWorkingDay: boolean;
  slotLength: string | null;
  slots: SlotView[];
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onPickDate: (date: string) => void;
  onSlot: (slot: SlotView, index: number) => void;
};

/** One day's slots from the backend grid; open slots can be selected to block, booked ones open the visit. */
export function SlotGrid(props: SlotGridProps) {
  const { day: labels } = SCHEDULE_CONFIG;

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <button type="button" onClick={props.onPrevious} className={styles.nav} aria-label={labels.previous}>
          <IconBack className={styles.navIcon} />
        </button>
        <h3 className={styles.title}>
          <IconClock className={styles.titleIcon} aria-hidden /> {props.title}
        </h3>
        <button type="button" onClick={props.onNext} className={styles.nav} aria-label={labels.next}>
          <IconChevron className={styles.navIcon} />
        </button>
        <span className={styles.tools}>
          <input
            type="date"
            value={props.date}
            onChange={(e) => props.onPickDate(e.target.value)}
            className={styles.dateInput}
            aria-label={props.title}
          />
          {!props.isToday && (
            <button type="button" onClick={props.onToday} className={styles.today}>
              {labels.today}
            </button>
          )}
        </span>
      </div>
      {props.slotLength && <p className={styles.slotLength}>{props.slotLength}</p>}

      {props.isLoading ? null : props.isWorkingDay ? (
        <div className={styles.grid}>
          {props.slots.map((slot, i) => (
            <button
              key={slot.key}
              type="button"
              onClick={() => props.onSlot(slot, i)}
              disabled={!slot.isClickable}
              className={`${styles.slot} ${slot.isSelected ? styles.selected : styles[slot.status]} ${
                slot.isElapsed ? styles.elapsed : ""
              }`}
            >
              {slot.time}
              <div className={styles.slotStatus}>{slot.label}</div>
            </button>
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <IconCalendar className={styles.emptyIcon} aria-hidden />
          <p className={styles.emptyText}>{labels.notWorking}</p>
          <p className={styles.tip}>{labels.notWorkingHint}</p>
        </div>
      )}
      <p className={styles.tip}>{props.isPast ? labels.tipPast : labels.tip}</p>
    </section>
  );
}
