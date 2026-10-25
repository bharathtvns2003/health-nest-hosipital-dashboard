import { ONLINE_CONFIG } from "@/config/doctor/online.config";
import type { OnlineStat } from "../../online.logic";
import styles from "./OnlineStats.module.scss";

/** Small counters under the lobby. */
export function OnlineStats({ stats }: { stats: OnlineStat[] }) {
  return (
    <div className={styles.stats}>
      {stats.map((stat) => {
        const { label, tone } = ONLINE_CONFIG.stats[stat.id];
        return (
          <div key={stat.id} className={styles.stat}>
            <div className={`${styles.value} ${styles[tone]}`}>{stat.value}</div>
            <div className={styles.label}>{label}</div>
          </div>
        );
      })}
    </div>
  );
}
