import {
  IconActivity,
  IconChevron,
  IconClock,
  IconSpark,
  IconUsers,
  IconVideo,
} from "@/components/icons";
import { DoctorShell } from "@/components/doctor/DoctorShell/DoctorShell";
import { KPIS, WEEK, type Kpi } from "./dashboard.data";
import { LiveQueue } from "./LiveQueue";
import { Avatar } from "./Pill";
import styles from "./DoctorDashboard.module.scss";

const KPI_ICONS: Record<Kpi["icon"], typeof IconUsers> = {
  users: IconUsers,
  clock: IconClock,
  video: IconVideo,
  activity: IconActivity,
};

export function DoctorDashboard() {
  return (
    <DoctorShell title="Good morning, Dr. Nair" active="dashboard">
      {/* KPIs */}
      <div className={styles.kpis}>
        {KPIS.map((k) => {
          const Icon = KPI_ICONS[k.icon];
          return (
            <div key={k.label} className={styles.card}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiIcon}>
                  <Icon className={styles.icon20} />
                </span>
                {k.trend && (
                  <span className={`${styles.trend} ${k.tone === "warn" ? styles.trendWarn : ""}`}>
                    {k.trend}
                  </span>
                )}
              </div>
              <div className={styles.kpiValue}>{k.value}</div>
              <div className={styles.kpiLabel}>{k.label}</div>
            </div>
          );
        })}
      </div>

      <div className={styles.grid}>
        <LiveQueue />

        <div className={styles.side}>
          {/* up next */}
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Up next</h2>
              <span className={`${styles.trend} ${styles.trendWarn} ${styles.timeBadge}`}>10:30</span>
            </div>
            <div className={styles.upNextPatient}>
              <Avatar init="AM" color="emerald" />
              <div>
                <div className={styles.upNextName}>Akash M. · 28</div>
                <div className={styles.upNextMeta}>Chest tightness · 3 days</div>
              </div>
            </div>
            <div className={styles.insight}>
              <IconSpark className={styles.insightIcon} />
              <span>Dr. Mitra summary ready — BP trend, active meds &amp; intake.</span>
            </div>
            <button type="button" className={styles.buttonBlock}>
              Open summary <IconChevron className={styles.icon16} />
            </button>
          </section>

          {/* week chart */}
          <section className={`${styles.card} ${styles.cardInteractive}`}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>This week</h2>
                <p className={styles.cardSubtitle}>Consultations per day</p>
              </div>
              <span className={styles.link}>
                View analytics <IconChevron className={styles.icon14} />
              </span>
            </div>
            <div className={styles.bars}>
              {WEEK.map((b, i) => (
                <div
                  key={i}
                  className={`${styles.bar} ${b.h === 100 ? styles.barPeak : ""}`}
                  style={{ height: `${b.h}%` }}
                />
              ))}
            </div>
            <div className={styles.barLabels}>
              {WEEK.map((b, i) => (
                <div key={i}>{b.d}</div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </DoctorShell>
  );
}
