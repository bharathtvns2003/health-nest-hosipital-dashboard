"use client";

import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { KpiCard } from "@/components/doctor/KpiCard/KpiCard";
import { ANALYTICS_CONFIG, ANALYTICS_PRESETS } from "@/config/doctor/analytics.config";
import { useAnalytics } from "./analytics.hooks";
import { ChartCard } from "./components/ChartCard/ChartCard";
import { Donut } from "./components/Donut/Donut";
import { Histogram } from "./components/Histogram/Histogram";
import styles from "./Analytics.module.scss";

export function Analytics() {
  const a = useAnalytics();
  const { labels, kpis, charts, presets } = ANALYTICS_CONFIG;

  return (
    <>
      <DoctorHeader title={labels.title} />
      <div className={styles.page}>
        <div className={styles.intro}>
          <div>
            <h2 className={styles.heading}>{labels.heading}</h2>
            <p className={styles.subtitle}>{a.rangeLabel}</p>
          </div>
          <div className={styles.controls}>
            <div className={styles.presets} role="tablist">
              {ANALYTICS_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  role="tab"
                  aria-selected={a.preset === p}
                  onClick={() => a.onPreset(p)}
                  className={`${styles.preset} ${a.preset === p ? styles.activePreset : ""}`}
                >
                  {presets[p]}
                </button>
              ))}
            </div>
            <input
              type="date"
              aria-label={labels.from}
              value={a.range?.from ?? ""}
              max={a.range?.to}
              onChange={(e) => a.onFrom(e.target.value)}
              className={styles.date}
            />
            <input
              type="date"
              aria-label={labels.to}
              value={a.range?.to ?? ""}
              min={a.range?.from}
              max={a.maxDate}
              onChange={(e) => a.onTo(e.target.value)}
              className={styles.date}
            />
          </div>
        </div>

        <ErrorMessage message={a.error} className={styles.error} />

        {a.isLoading || !a.view ? (
          !a.error && <p className={styles.message}>{labels.loading}</p>
        ) : (
          <div className={a.isRefreshing ? styles.refreshing : undefined}>
            <div className={styles.kpis}>
              {a.view.kpis.map((kpi) => (
                <KpiCard key={kpi.id} {...kpis[kpi.id]} value={kpi.value} trend={kpi.trend} tone="muted" />
              ))}
            </div>

            <div className={styles.wide}>
              <ChartCard title={a.seriesChart.title} subtitle={a.seriesChart.subtitle}>
                <Histogram bars={a.view.series.bars} tone={charts.perDay.tone} dense={a.isSeriesDense} />
              </ChartCard>
            </div>

            <div className={styles.grid}>
              <ChartCard title={charts.ages.title} subtitle={charts.ages.subtitle}>
                <Histogram bars={a.view.ages} tone={charts.ages.tone} />
              </ChartCard>
              <ChartCard title={charts.durations.title} subtitle={charts.durations.subtitle}>
                <Histogram bars={a.view.durations} tone={charts.durations.tone} />
              </ChartCard>
              <ChartCard title={charts.gender.title} subtitle={charts.gender.subtitle}>
                <Histogram bars={a.view.gender} tone={charts.gender.tone} />
              </ChartCard>
              <ChartCard title={charts.returning.title} subtitle={charts.returning.subtitle}>
                <div className={styles.donuts}>
                  <Donut donut={a.view.returning} />
                </div>
              </ChartCard>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
