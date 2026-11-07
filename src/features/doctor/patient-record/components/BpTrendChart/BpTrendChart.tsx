import type { CSSProperties } from "react";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import type { BpChartView } from "../../patient-record.types";
import styles from "./BpTrendChart.module.scss";

// Allowed exception (rule 9): each element sets one CSS variable for a runtime
// position. --low (on the column) is inherited by its range bar.
const cssVar = (name: string, percent: number) => ({ [name]: `${percent}%` }) as CSSProperties;

/** Each reading is a bar from diastolic (bottom) to systolic (top). */
export function BpTrendChart({ chart }: { chart: BpChartView }) {
  const { labels } = PATIENT_RECORD_CONFIG;

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div className={styles.title}>
          {chart.title} <span className={styles.note}>{labels.bpTrendNote}</span>
        </div>
        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={styles.swatch} /> {labels.bpLegendNormal}
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchElevated}`} /> {chart.legendElevated}
          </span>
        </div>
      </div>

      <div className={styles.chart}>
        <div className={styles.axis} aria-hidden>
          {chart.ticks.map((line) => (
            <span
              key={line.value}
              className={`${styles.tick} ${line.threshold ? styles.tickThreshold : ""}`}
              style={cssVar("--pos", line.percent)}
            >
              {line.value}
            </span>
          ))}
        </div>

        <div className={styles.plot}>
          {chart.gridlines.map((line) => (
            <span key={line.value} className={styles.gridline} style={cssVar("--pos", line.percent)} />
          ))}
          {chart.thresholds.map((line) => (
            <span key={line.value} className={styles.threshold} style={cssVar("--pos", line.percent)} />
          ))}

          <div className={styles.columns}>
            {chart.bars.map((bar) => (
              <div
                key={bar.date}
                className={styles.column}
                role="img"
                aria-label={bar.ariaLabel}
                style={cssVar("--low", bar.lowPercent)}
              >
                <div
                  className={`${styles.range} ${bar.elevated ? styles.elevated : ""}`}
                  style={cssVar("--high", bar.highPercent)}
                >
                  <span className={styles.systolic}>{bar.systolic}</span>
                  <span className={styles.diastolic}>{bar.diastolic}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div />
        <div className={styles.labels}>
          {chart.bars.map((bar) => (
            <div key={bar.date} className={styles.label}>
              {bar.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
