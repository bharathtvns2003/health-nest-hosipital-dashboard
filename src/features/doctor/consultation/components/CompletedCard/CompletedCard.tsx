import Link from "next/link";
import { IconCheck } from "@/components/icons";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import styles from "./CompletedCard.module.scss";

type CompletedCardProps = { duration: string; dashboardHref: string };

/** Shown once the consultation is saved. */
export function CompletedCard({ duration, dashboardHref }: CompletedCardProps) {
  const { labels } = CONSULTATION_CONFIG;

  return (
    <div className={styles.card}>
      <div className={styles.badge}>
        <IconCheck className={styles.badgeIcon} />
      </div>
      <h2 className={styles.title}>{labels.completedTitle}</h2>
      <p className={styles.body}>
        {labels.completedDuration} <strong>{duration}</strong>
        {DOCTOR_COMMON_CONFIG.separator}
        {labels.completedBody}
      </p>
      <div className={styles.note}>{labels.completedNote}</div>
      <Link href={dashboardHref} className={styles.button}>
        {labels.backToDashboard}
      </Link>
    </div>
  );
}
