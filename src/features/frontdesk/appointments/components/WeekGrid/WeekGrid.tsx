"use client";

import { useState } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { APPOINTMENTS_CONFIG } from "@/config/frontdesk/appointments.config";
import type { WeekDayView, WeekHourRow } from "../../appointments.types";
import { toEventLabel, toEventMeta } from "../../appointments.utils";
import styles from "./WeekGrid.module.scss";

type WeekGridProps = {
  days: WeekDayView[];
  hours: WeekHourRow[];
  selectedId: string | null;
  onSelect: (visitId: string) => void;
};

/** The week from today as a day-by-hour grid; each visit opens its details. */
export function WeekGrid({ days, hours, selectedId, onSelect }: WeekGridProps) {
  // Phones show one day at a time (the rest of the week is a tap away); wider screens show all.
  const [dayIndex, setDayIndex] = useState(0);
  const isShown = (i: number) => (i === dayIndex ? "" : styles.phoneHidden);

  return (
    <div className={styles.card}>
      <div className={styles.dayTabs} role="tablist" aria-label={APPOINTMENTS_CONFIG.calendar.dayTabs}>
        {days.map((day, i) => (
          <button
            key={day.date}
            type="button"
            role="tab"
            aria-selected={i === dayIndex}
            className={`${styles.dayTab} ${i === dayIndex ? styles.dayTabActive : ""}`}
            onClick={() => setDayIndex(i)}
          >
            <span className={styles.dayName}>{day.name}</span>
            <span className={styles.dayNumber}>{day.dayOfMonth}</span>
          </button>
        ))}
      </div>
      <div className={styles.grid} role="table" aria-label={APPOINTMENTS_CONFIG.calendar.label}>
        <div className={styles.headerRow} role="row">
          <span className={styles.gutter} aria-hidden />
          {days.map((day, i) => (
            <div key={day.date} role="columnheader" className={`${styles.day} ${day.isToday ? styles.today : ""} ${isShown(i)}`}>
              <span className={styles.dayName}>{day.name}</span>
              <span className={styles.dayNumber}>{day.dayOfMonth}</span>
            </div>
          ))}
        </div>
        {hours.map((row) => (
          <div key={row.hour} className={styles.hourRow} role="row">
            <span className={`${styles.hour} ${row.isNow ? styles.nowLabel : ""}`} role="rowheader">
              {row.label}
              {row.isNow && <span className={styles.nowTag}>{APPOINTMENTS_CONFIG.calendar.now}</span>}
            </span>
            {row.cells.map((events, i) => (
              <div
                key={days[i].date}
                className={`${styles.cell} ${events.length === 0 ? styles.empty : ""} ${row.isNow && days[i].isToday ? styles.now : ""} ${isShown(i)}`}
                role="cell"
              >
                {events.map((event) => (
                  <button
                    key={event.visitId}
                    type="button"
                    aria-label={toEventLabel(event)}
                    aria-pressed={event.visitId === selectedId}
                    className={`${styles.event} ${styles[event.statusTone]}`}
                    onClick={() => onSelect(event.visitId)}
                  >
                    <Avatar name={event.patientName} seed={event.patientId} size="xs" />
                    <span className={styles.eventText}>
                      <span className={styles.eventName}>{event.patientName}</span>
                      <span className={styles.eventMeta}>{toEventMeta(event)}</span>
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
