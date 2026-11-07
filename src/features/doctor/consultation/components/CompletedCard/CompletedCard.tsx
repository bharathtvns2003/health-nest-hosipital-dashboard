import Link from "next/link";
import { IconCheck, IconChevron } from "@/components/icons";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import type { CompletedView } from "../../consultation.types";
import styles from "./CompletedCard.module.scss";

type CompletedCardProps = {
  view: CompletedView;
  dashboardHref: string;
  /** The next checked-in patient's summary, when there is one. */
  next: { label: string; href: string } | null;
};

/** Shown once the consultation is completed (or was already). */
export function CompletedCard({ view, dashboardHref, next }: CompletedCardProps) {
  const { labels, complete } = CONSULTATION_CONFIG;

  return (
    <div className={styles.card}>
      <div className={styles.badge}>
        <IconCheck className={styles.badgeIcon} aria-hidden />
      </div>
      <h2 className={styles.title}>{view.title}</h2>
      <p className={styles.body}>{view.duration}</p>
      {view.lines.length > 0 && (
        <div className={styles.note}>
          {view.lines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      )}
      <p className={styles.closed}>{complete.accessClosed}</p>
      {next && (
        <Link href={next.href} className={styles.button}>
          {next.label}
          <IconChevron className={styles.buttonIcon} aria-hidden />
        </Link>
      )}
      <Link href={dashboardHref} className={next ? styles.secondary : styles.button}>
        {labels.backToDashboard}
      </Link>
    </div>
  );
}
