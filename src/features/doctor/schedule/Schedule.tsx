"use client";

import { AvailabilitySummary } from "./components/AvailabilitySummary/AvailabilitySummary";
import { DayTabs } from "./components/DayTabs/DayTabs";
import { SlotGrid } from "./components/SlotGrid/SlotGrid";
import { DoctorShell } from "@/components/doctor/DoctorShell/DoctorShell";
import { IconCheck } from "@/components/icons";
import { Toast } from "@/components/Toast/Toast";
import { SCHEDULE_CONFIG, SLOT_STATUSES } from "@/config/doctor/schedule.config";
import { useSchedule } from "./schedule.logic";
import styles from "./Schedule.module.scss";

export function Schedule() {
  const schedule = useSchedule();
  const { title, labels, statusLabels, toastDurationMs } = SCHEDULE_CONFIG;

  return (
    <DoctorShell title={title} active="schedule">
      <div className={styles.page}>
        <div className={styles.intro}>
          <div>
            <h2 className={styles.heading}>{labels.heading}</h2>
            <p className={styles.description}>{labels.description}</p>
          </div>
          <div className={styles.legend}>
            {SLOT_STATUSES.map((status) => (
              <span key={status} className={styles.legendItem}>
                <i className={`${styles.swatch} ${styles[status]}`} /> {statusLabels[status]}
              </span>
            ))}
          </div>
        </div>

        {schedule.isLoading ? (
          <p className={styles.message}>{labels.loading}</p>
        ) : schedule.error && !schedule.day ? (
          <p className={styles.error}>{schedule.error}</p>
        ) : (
          schedule.day &&
          schedule.activeTab && (
            <>
              <DayTabs
                tabs={schedule.tabs}
                activeDay={schedule.activeDay}
                onSelect={schedule.onSelectDay}
              />

              <div className={styles.grid}>
                <SlotGrid
                  tab={schedule.activeTab}
                  day={schedule.day}
                  onToggleSlot={schedule.onToggleSlot}
                  onToggleWorkingDay={schedule.onToggleWorkingDay}
                />

                <div className={styles.side}>
                  <AvailabilitySummary counts={schedule.counts} />
                  <button
                    type="button"
                    onClick={schedule.onSave}
                    disabled={schedule.isSaving}
                    className={styles.save}
                  >
                    <IconCheck className={styles.saveIcon} />
                    {schedule.isSaving ? labels.saving : labels.save}
                  </button>
                  {schedule.error && <p className={styles.error}>{schedule.error}</p>}
                </div>
              </div>
            </>
          )
        )}
      </div>

      <Toast
        message={labels.saved}
        show={schedule.showSaved}
        onClose={schedule.onDismissSaved}
        duration={toastDurationMs}
      />
    </DoctorShell>
  );
}
