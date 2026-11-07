import type { CSSProperties } from "react";
import Link from "next/link";
import { IconChevron } from "@/components/icons";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import type { WeekBar } from "../../dashboard.types";
import styles from "./WeekChart.module.scss";

/** Completed consultations per day this week (today highlighted); the whole card links to analytics. */
export function WeekChart({ bars }: { bars: WeekBar[] }) {
  const { labels } = DASHBOARD_CONFIG;

  return (
    <Link href={DOCTOR_ROUTES.analytics} className={styles.panel}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>{labels.week}</h2>
          <p className={styles.subtitle}>{labels.weekSubtitle}</p>
        </div>
        <span className={styles.link}>
          {labels.viewAnalytics} <IconChevron className={styles.linkIcon} />
        </span>
      </div>
      <div className={styles.bars}>
        {bars.map((bar) => (
          <div
            key={bar.date}
            className={`${styles.bar} ${bar.isToday ? styles.today : ""}`}
            role="img"
            aria-label={bar.ariaLabel}
            // Allowed exception: one CSS variable for a runtime value.
            style={{ "--bar-height": `${bar.heightPercent}%` } as CSSProperties}
          />
        ))}
      </div>
      <div className={styles.labels}>
        {bars.map((bar) => (
          <div key={bar.date} className={styles.label} aria-hidden>
            {bar.label}
          </div>
        ))}
      </div>
    </Link>
  );
}
