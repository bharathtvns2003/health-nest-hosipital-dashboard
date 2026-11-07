import type { VitalTile } from "../../patient-record.types";
import styles from "./VitalsGrid.module.scss";

/** The latest reading of each vital in the doctor's template; elevated BP is flagged. */
export function VitalsGrid({ tiles }: { tiles: VitalTile[] }) {
  return (
    <div className={styles.grid}>
      {tiles.map((tile) => (
        <div key={tile.key} className={`${styles.tile} ${tile.flagged ? styles.flagged : ""}`}>
          <div className={styles.label}>{tile.label}</div>
          <div className={styles.value}>
            {tile.value}
            {tile.unit && <span className={styles.unit}>{tile.unit}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
