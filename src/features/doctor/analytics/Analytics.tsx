"use client";

import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { KpiCard } from "@/components/doctor/KpiCard/KpiCard";
import { ANALYTICS_CONFIG } from "@/config/doctor/analytics.config";
import { useAnalytics } from "./analytics.logic";
import { ChartCard } from "./components/ChartCard/ChartCard";
import { Donut } from "./components/Donut/Donut";
import { Histogram } from "./components/Histogram/Histogram";
import styles from "./Analytics.module.scss";

export function Analytics() {
  const { isLoading, error, view } = useAnalytics();
  const { labels, kpis, charts } = ANALYTICS_CONFIG;

  return (
    <>
      <DoctorHeader title={labels.title} />
      <div className={styles.page}>
        <div className={styles.intro}>
          <div>
            <h2 className={styles.heading}>{labels.heading}</h2>
            <p className={styles.subtitle}>{labels.subtitle}</p>
          </div>
          <span className={styles.period}>{labels.period}</span>
        </div>

        {isLoading || !view ? (
          <p className={error ? styles.error : styles.message}>{error ?? labels.loading}</p>
        ) : (
          <>
            <div className={styles.kpis}>
              {view.kpis.map((kpi) => (
                <KpiCard
                  key={kpi.id}
                  {...kpis[kpi.id]}
                  value={kpi.value}
                  trend={kpi.trend}
                  tone={kpi.tone}
                />
              ))}
            </div>

            <div className={styles.grid}>
              <ChartCard {...charts.visits}>
                <Histogram bars={view.visits} tone={charts.visits.tone} />
              </ChartCard>
              <ChartCard {...charts.ages}>
                <Histogram bars={view.ages} tone={charts.ages.tone} />
              </ChartCard>
              <ChartCard {...charts.durations}>
                <Histogram bars={view.durations} tone={charts.durations.tone} />
              </ChartCard>
              <ChartCard {...charts.mix}>
                <div className={styles.donuts}>
                  {view.donuts.map((donut) => (
                    <Donut key={donut.id} donut={donut} />
                  ))}
                </div>
              </ChartCard>
            </div>
          </>
        )}
      </div>
    </>
  );
}
