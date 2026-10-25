import type { CSSProperties } from "react";
import type { HistogramBar, HistogramTone } from "../../analytics.logic";
import styles from "./Histogram.module.scss";

/** Vertical bars with the value above and the label below each one. */
export function Histogram({ bars, tone }: { bars: HistogramBar[]; tone: HistogramTone }) {
  return (
    <ul className={`${styles.chart} ${styles[tone]}`}>
      {bars.map((bar) => (
        <li key={bar.key} className={styles.column} aria-label={bar.ariaLabel}>
          <span className={styles.track}>
            <span
              className={styles.bar}
              // Allowed exception: one CSS variable for a runtime value.
              style={{ "--bar-height": `${bar.heightPercent}%` } as CSSProperties}
            >
              <span className={styles.value} aria-hidden>
                {bar.value}
              </span>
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
