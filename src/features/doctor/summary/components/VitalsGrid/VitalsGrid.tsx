import { SUMMARY_CONFIG } from "@/config/doctor/summary.config";
import type { Vital } from "../../summary.logic";
import styles from "./VitalsGrid.module.scss";

export function VitalsGrid({ vitals }: { vitals: Vital[] }) {
  return (
    <div className={styles.grid}>
      {vitals.map((vital) => {
        const { label, unit } = SUMMARY_CONFIG.vitals[vital.id];
        return (
          <div key={vital.id} className={`${styles.tile} ${vital.flagged ? styles.flagged : ""}`}>
            <div className={styles.label}>{label}</div>
            <div className={styles.value}>
              {vital.value}
              <span className={styles.unit}>{unit}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
