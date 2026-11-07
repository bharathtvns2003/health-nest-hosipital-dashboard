"use client";

import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { KpiCard } from "@/components/doctor/KpiCard/KpiCard";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import { useDoctorProfile } from "@/features/doctor/profile/profile.hooks";
import { InRoomCard } from "./components/InRoomCard/InRoomCard";
import { LiveQueue } from "./components/LiveQueue/LiveQueue";
import { UpNextCard } from "./components/UpNextCard/UpNextCard";
import { WeekChart } from "./components/WeekChart/WeekChart";
import { useDashboard } from "./dashboard.hooks";
import styles from "./Dashboard.module.scss";

export function Dashboard() {
  const { profile } = useDoctorProfile();
  const dashboard = useDashboard(profile?.fullName);
  const { kpis } = DASHBOARD_CONFIG;

  return (
    <>
      <DoctorHeader title={dashboard.title} />
      <ErrorMessage message={dashboard.error} className={styles.error} />
      {dashboard.isLoading ? (
        <p className={styles.message}>{dashboard.loadingMessage}</p>
      ) : (
        <>
          <div className={styles.kpis}>
            {dashboard.kpis.map((kpi) => (
              <KpiCard key={kpi.id} {...kpis[kpi.id]} value={kpi.value} trend={kpi.trend} tone={kpi.tone} />
            ))}
          </div>

          <div className={styles.grid}>
            <LiveQueue
              rows={dashboard.rows}
              updatedLabel={dashboard.updatedLabel}
              actionError={dashboard.actionError}
              undo={dashboard.undo}
              busyId={dashboard.busyId}
              readinessOf={dashboard.readinessOf}
              onStart={dashboard.onStart}
              onResume={dashboard.onResume}
              onCancel={dashboard.onCancel}
            />
            <div className={styles.side}>
              {dashboard.inRoom && <InRoomCard row={dashboard.inRoom} onResume={dashboard.onResume} />}
              <UpNextCard
                row={dashboard.upNext}
                readiness={dashboard.upNext ? dashboard.readinessOf(dashboard.upNext) : null}
              />
              <WeekChart bars={dashboard.bars} />
            </div>
          </div>
        </>
      )}
    </>
  );
}
