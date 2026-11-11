"use client";

import { useState } from "react";
import { IconBack, IconChevron } from "@/components/icons";
import { BOOKING_CONFIG } from "@/config/frontdesk/booking.config";
import { shiftMonth, toMonthGrid, toMonthLabel, toMonthView } from "../../booking.utils";
import styles from "./MiniCalendar.module.scss";

type MiniCalendarProps = {
  /** "YYYY-MM-DD"; earlier days can't be picked. */
  today: string;
  selected: string | null;
  onSelect: (date: string) => void;
};

/** Month picker for a booking date; past days are disabled (the backend refuses them). */
export function MiniCalendar({ today, selected, onSelect }: MiniCalendarProps) {
  const { calendarPicker: labels } = BOOKING_CONFIG;
  const [month, setMonth] = useState(() => toMonthView(selected ?? today));
  // A date chosen elsewhere brings its month into view.
  const [shown, setShown] = useState(selected);
  if (shown !== selected) {
    setShown(selected);
    if (selected) setMonth(toMonthView(selected));
  }
  const cells = toMonthGrid(month, today, selected);

  return (
    <div className={styles.calendar}>
      <div className={styles.nav}>
        <button type="button" className={styles.navButton} aria-label={labels.previous} onClick={() => setMonth(shiftMonth(month, -1))}>
          <IconBack className={styles.navIcon} aria-hidden />
        </button>
        <span className={styles.month} aria-live="polite">
          {toMonthLabel(month)}
        </span>
        <button type="button" className={styles.navButton} aria-label={labels.next} onClick={() => setMonth(shiftMonth(month, 1))}>
          <IconChevron className={styles.navIcon} aria-hidden />
        </button>
      </div>
      <div className={styles.grid}>
        {labels.weekdays.map((day) => (
          <span key={day} className={styles.weekday} aria-hidden>
            {day}
          </span>
        ))}
        {cells.map((cell, i) =>
          cell.date ? (
            <button
              key={cell.date}
              type="button"
              disabled={cell.isPast}
              aria-label={cell.ariaLabel}
              aria-pressed={cell.isSelected}
              className={`${styles.day} ${cell.isToday ? styles.today : ""} ${cell.isSelected ? styles.selected : ""}`}
              onClick={() => cell.date && onSelect(cell.date)}
            >
              {cell.label}
            </button>
          ) : (
            <span key={`blank-${i}`} aria-hidden />
          ),
        )}
      </div>
    </div>
  );
}
