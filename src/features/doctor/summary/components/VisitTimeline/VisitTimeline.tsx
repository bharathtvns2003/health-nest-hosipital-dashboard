import { formatVisitDate, type PastVisit } from "../../summary.logic";
import styles from "./VisitTimeline.module.scss";

export function VisitTimeline({ visits }: { visits: PastVisit[] }) {
  return (
    <ol className={styles.timeline}>
      {visits.map((visit) => (
        <li key={`${visit.date}-${visit.source}`} className={styles.item}>
          <span className={styles.dot} />
          <div className={styles.date}>{formatVisitDate(visit.date)}</div>
          <div className={styles.source}>{visit.source}</div>
          <div className={styles.note}>{visit.note}</div>
        </li>
      ))}
    </ol>
  );
}
