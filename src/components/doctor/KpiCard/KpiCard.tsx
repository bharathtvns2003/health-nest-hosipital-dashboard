import { IconActivity, IconClock, IconUsers, IconVideo } from "@/components/icons";
import type { KPI_ICONS, KPI_TONES } from "@/config/doctor/common.config";
import styles from "./KpiCard.module.scss";

const ICONS = {
  users: IconUsers,
  clock: IconClock,
  video: IconVideo,
  activity: IconActivity,
} as const satisfies Record<(typeof KPI_ICONS)[number], typeof IconUsers>;

type KpiCardProps = {
  icon: (typeof KPI_ICONS)[number];
  label: string;
  value: string;
  /** Short note in the top-right corner, e.g. "+12%". */
  trend?: string;
  tone?: (typeof KPI_TONES)[number];
};

/** A headline number with its icon, label and optional trend. */
export function KpiCard({ icon, label, value, trend, tone = "good" }: KpiCardProps) {
  const Icon = ICONS[icon];

  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span className={styles.icon}>
          <Icon className={styles.iconSvg} />
        </span>
        {trend && <span className={`${styles.trend} ${styles[tone]}`}>{trend}</span>}
      </div>
      <div className={styles.value}>{value}</div>
      <div className={styles.label}>{label}</div>
    </div>
  );
}
