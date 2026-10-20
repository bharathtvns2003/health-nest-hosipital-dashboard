"use client";

import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import { KpiCard } from "./components/KpiCard/KpiCard";
import { LiveQueue } from "./components/LiveQueue/LiveQueue";
import { UpNextCard } from "./components/UpNextCard/UpNextCard";
import { WeekChart } from "./components/WeekChart/WeekChart";
import { useDashboard } from "./dashboard.logic";
import styles from "./Dashboard.module.scss";

export function Dashboard() {
  const dashboard = useDashboard();
  const { labels } = DASHBOARD_CONFIG;

  return (
    <>
      <DoctorHeader title={dashboard.title} />
      {dashboard.isLoading ? (
        <p className={styles.message}>{labels.loading}</p>
      ) : dashboard.error ? (
        <p className={styles.error}>{dashboard.error}</p>
      ) : (
        <>
          <div className={styles.kpis}>
            {dashboard.kpis.map((kpi) => (
              <KpiCard key={kpi.id} kpi={kpi} />
            ))}
          </div>

          <div className={styles.grid}>
            <LiveQueue
              rows={dashboard.rows}
              filter={dashboard.filter}
              onFilterChange={dashboard.onFilterChange}
            />
            <div className={styles.side}>
              <UpNextCard upNext={dashboard.upNext} />
              <WeekChart bars={dashboard.bars} />
            </div>
          </div>
        </>
      )}
    </>
  );
}
