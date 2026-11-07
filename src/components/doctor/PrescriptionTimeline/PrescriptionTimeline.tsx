import { Pill } from "@/components/doctor/Pill/Pill";
import { IconDoc, IconPill } from "@/components/icons";
import type { PrescriptionEntry } from "@/features/doctor/patient-record/patient-record.types";
import styles from "./PrescriptionTimeline.module.scss";

type PrescriptionTimelineProps = {
  entries: PrescriptionEntry[];
  /** Offers "View pages" on scanned prescriptions (the consultation's full history). */
  onViewPages?: (entry: PrescriptionEntry) => void;
};

/** Prescriptions newest first on a rail: date, prescriber, source and status, then the medicines. */
export function PrescriptionTimeline({ entries, onViewPages }: PrescriptionTimelineProps) {
  return (
    <ol className={styles.timeline}>
      {entries.map((entry) => (
        <li key={entry.key} className={styles.item}>
          <span className={styles.dot} aria-hidden />
          <div className={styles.top}>
            <span className={styles.date}>{entry.date}</span>
            {entry.tags.map((tag) => (
              <Pill key={tag.label} tone={tag.tone}>
                {tag.label}
              </Pill>
            ))}
          </div>
          <div className={styles.source}>{entry.prescriber}</div>
          {entry.lines.length > 0 && (
            <ul className={styles.medicines}>
              {entry.lines.map((line, i) => (
                <li key={i} className={styles.medicine}>
                  <IconPill className={styles.medicineIcon} aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
          )}
          {entry.note && <div className={styles.note}>{entry.note}</div>}
          {onViewPages && entry.pagesLabel && (
            <button type="button" onClick={() => onViewPages(entry)} className={styles.pages}>
              <IconDoc className={styles.pagesIcon} aria-hidden /> {entry.pagesLabel}
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}
