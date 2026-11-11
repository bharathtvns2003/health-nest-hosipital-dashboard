import type { SittingView } from "@/features/frontdesk/doctors/doctors.types";
import styles from "./SittingList.module.scss";

type SittingListProps = {
  sittings: SittingView[];
  selected: string | null;
  onSelect: (start: string) => void;
};

/** A doctor's sittings on a day: hours, tokens issued, the next number and who is waiting. */
export function SittingList({ sittings, selected, onSelect }: SittingListProps) {
  return (
    <div className={styles.list}>
      {sittings.map((sitting) => {
        const isSelected = sitting.start === selected;
        return (
          <button
            key={sitting.start}
            type="button"
            aria-pressed={isSelected}
            className={`${styles.sitting} ${isSelected ? styles.selected : ""} ${sitting.isOver ? styles.over : ""}`}
            onClick={() => onSelect(sitting.start)}
          >
            <span className={styles.range}>{sitting.label}</span>
            <span className={styles.meta}>{sitting.meta}</span>
          </button>
        );
      })}
    </div>
  );
}
