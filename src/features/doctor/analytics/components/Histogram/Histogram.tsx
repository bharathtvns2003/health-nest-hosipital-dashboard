import type { CSSProperties } from "react";
import type { HistogramBar, HistogramTone } from "../../analytics.types";
import styles from "./Histogram.module.scss";

type HistogramProps = {
  bars: HistogramBar[];
  tone: HistogramTone;
  /**
   * Long series (a bar per day): thin gaps, no numbers above the bars and labels
   * that may run past their narrow column. Each bar keeps its aria-label.
   */
  dense?: boolean;
};

/** Vertical bars with the value above and the label below each one. */
export function Histogram({ bars, tone, dense = false }: HistogramProps) {
  return (
    <ul className={`${styles.chart} ${styles[tone]} ${dense ? styles.dense : ""}`}>
      {bars.map((bar) => (
        <li key={bar.key} className={styles.column} aria-label={bar.ariaLabel} title={bar.ariaLabel}>
          <span className={styles.track}>
            <span
              className={styles.bar}
              // Allowed exception: one CSS variable for a runtime value.
              style={{ "--bar-height": `${bar.heightPercent}%` } as CSSProperties}
            >
              {!dense && (
                <span className={styles.value} aria-hidden>
                  {bar.value}
                </span>
              )}
            </span>
          </span>
          <span className={styles.label} aria-hidden>
            {bar.label}
          </span>
        </li>
      ))}
    </ul>
  );
}
