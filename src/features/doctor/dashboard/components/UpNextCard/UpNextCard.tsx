import Link from "next/link";
import { Avatar } from "@/components/doctor/Avatar/Avatar";
import { IconChevron } from "@/components/icons";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import type { MitraReadiness, QueueRow } from "../../dashboard.types";
import { MitraPill } from "../MitraPill/MitraPill";
import styles from "./UpNextCard.module.scss";

/** The next checked-in patient and a link to their pre-consultation summary. */
export function UpNextCard({ row, readiness }: { row: QueueRow | null; readiness: MitraReadiness | null }) {
  const { labels } = DASHBOARD_CONFIG;

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title}>{labels.upNext}</h2>
        {row && <span className={styles.time}>{row.time}</span>}
      </div>

      {row ? (
        <>
          <div className={styles.patient}>
            <Avatar name={row.patientName} seed={row.patientId} />
            <div>
              <div className={styles.name}>{row.patientName}</div>
              <div className={styles.meta}>{row.complaint}</div>
            </div>
          </div>
          {readiness && (
            <div className={styles.insight}>
              <MitraPill readiness={readiness} />
            </div>
          )}
          <Link href={row.summaryHref} className={styles.button}>
            {labels.openSummary} <IconChevron className={styles.buttonIcon} />
          </Link>
        </>
      ) : (
        <p className={styles.empty}>{labels.upNextEmpty}</p>
      )}
    </section>
  );
}
