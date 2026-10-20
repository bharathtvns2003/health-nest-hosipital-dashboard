import { IconActivity, IconClock, IconUsers, IconVideo } from "@/components/icons";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import type { Kpi } from "../../dashboard.logic";
import styles from "./KpiCard.module.scss";

const ICONS = {
  users: IconUsers,
  clock: IconClock,
  video: IconVideo,
  activity: IconActivity,
} as const;

export function KpiCard({ kpi }: { kpi: Kpi }) {
  const { label, icon } = DASHBOARD_CONFIG.kpis[kpi.id];
  const Icon = ICONS[icon];

  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span className={styles.icon}>
          <Icon className={styles.iconSvg} />
        </span>
        {kpi.trend && (
          <span className={`${styles.trend} ${kpi.tone === "warn" ? styles.warn : ""}`}>{kpi.trend}</span>
        )}
      </div>
      <div className={styles.value}>{kpi.value}</div>
      <div className={styles.label}>{label}</div>
    </div>
  );
}
