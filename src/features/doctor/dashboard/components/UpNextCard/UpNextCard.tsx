import Link from "next/link";
import { IconChevron, IconSpark } from "@/components/icons";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import type { UpNextView } from "../../dashboard.logic";
import { Avatar } from "../Avatar/Avatar";
import styles from "./UpNextCard.module.scss";

export function UpNextCard({ upNext }: { upNext: UpNextView | null }) {
  const { labels } = DASHBOARD_CONFIG;

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title}>{labels.upNext}</h2>
        {upNext && <span className={styles.time}>{upNext.time}</span>}
      </div>

      {upNext ? (
        <>
          <div className={styles.patient}>
            <Avatar avatar={upNext.avatar} />
            <div>
              <div className={styles.name}>
                {upNext.name}
                {labels.separator}
                {upNext.age}
              </div>
              <div className={styles.meta}>
                {upNext.complaint}
                {labels.separator}
                {upNext.duration}
              </div>
            </div>
          </div>
          <div className={styles.insight}>
            <IconSpark className={styles.insightIcon} />
            <span>{labels.mitraSummary}</span>
          </div>
          <Link href={DOCTOR_ROUTES.summary} className={styles.button}>
            {labels.openSummary} <IconChevron className={styles.buttonIcon} />
          </Link>
        </>
      ) : (
        <p className={styles.empty}>{labels.upNextEmpty}</p>
      )}
    </section>
  );
}
