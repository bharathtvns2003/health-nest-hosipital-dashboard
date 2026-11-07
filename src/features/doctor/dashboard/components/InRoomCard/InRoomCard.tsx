import Link from "next/link";
import { Avatar } from "@/components/doctor/Avatar/Avatar";
import { IconStetho } from "@/components/icons";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import type { QueueRow } from "../../dashboard.types";
import styles from "./InRoomCard.module.scss";

/** The visit currently in consultation, with a way back into it. */
export function InRoomCard({ row, onResume }: { row: QueueRow; onResume: (row: QueueRow) => void }) {
  const { labels } = DASHBOARD_CONFIG;
  const content = (
    <>
      <IconStetho className={styles.buttonIcon} aria-hidden /> {labels.resumeConsultation}
    </>
  );

  return (
    <section className={styles.panel}>
      <div className={styles.eyebrow}>
        <span className={styles.dot} aria-hidden /> {labels.inConsultation}
      </div>
      <div className={styles.patient}>
        <Avatar name={row.patientName} seed={row.patientId} />
        <div>
          <div className={styles.name}>{row.patientName}</div>
          <div className={styles.meta}>{row.complaint}</div>
        </div>
      </div>
      {row.resumeHref ? (
        <Link href={row.resumeHref} className={styles.button}>
          {content}
        </Link>
      ) : (
        <button type="button" onClick={() => onResume(row)} className={styles.button}>
          {content}
        </button>
      )}
    </section>
  );
}
