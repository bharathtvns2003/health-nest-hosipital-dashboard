"use client";

import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { Toast } from "@/components/Toast/Toast";
import { SCHEDULE_CONFIG, SCHEDULE_TABS, SLOT_STATUSES } from "@/config/doctor/schedule.config";
import { AvailabilitySummary } from "./components/AvailabilitySummary/AvailabilitySummary";
import { BlockPanel } from "./components/BlockPanel/BlockPanel";
import { DateChanges } from "./components/DateChanges/DateChanges";
import { SlotGrid } from "./components/SlotGrid/SlotGrid";
import { WeeklyHours } from "./components/WeeklyHours/WeeklyHours";
import { useSchedule } from "./schedule.hooks";
import styles from "./Schedule.module.scss";

export function Schedule() {
  const schedule = useSchedule();
  const { day, week, overrides } = schedule;
  const { title, labels, tabs, statusLabels, toastDurationMs } = SCHEDULE_CONFIG;
  const loadError = schedule.tab === "day" ? day.error : schedule.tab === "week" ? week.error : overrides.error;

  return (
    <>
      <DoctorHeader title={title} />
      <div className={styles.page}>
        <div className={styles.intro}>
          <div>
            <h2 className={styles.heading}>{labels.heading}</h2>
            <p className={styles.description}>{labels.description}</p>
          </div>
          <div className={styles.tabs} role="tablist">
            {SCHEDULE_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={schedule.tab === tab}
                onClick={() => schedule.onTab(tab)}
                className={`${styles.tab} ${schedule.tab === tab ? styles.activeTab : ""}`}
              >
                {tabs[tab]}
              </button>
            ))}
          </div>
        </div>

        <ErrorMessage message={loadError} className={styles.error} />
        <ErrorMessage message={schedule.saveError} className={styles.error} />

        {schedule.tab === "day" && (
          <>
            <div className={styles.legend}>
              {SLOT_STATUSES.map((status) => (
                <span key={status} className={styles.legendItem}>
                  <i className={`${styles.swatch} ${styles[status]}`} /> {statusLabels[status]}
                </span>
              ))}
            </div>
            <div className={styles.grid}>
              <SlotGrid
                title={day.title}
                date={day.date}
                isToday={day.isToday}
                isPast={day.isPast}
                isLoading={day.isLoading}
                isWorkingDay={day.isWorkingDay}
                slotLength={day.slotLength}
                slots={day.slots}
                onPrevious={day.onPrevious}
                onNext={day.onNext}
                onToday={day.onToday}
                onPickDate={day.onPickDate}
                onSlot={day.onSlot}
              />
              <div className={styles.side}>
                <AvailabilitySummary summary={day.summary} />
                <BlockPanel
                  selectionLabel={day.selectionLabel}
                  reason={day.reason}
                  blocked={day.blocked}
                  isSaving={day.isSaving}
                  onReason={day.onReason}
                  onClear={day.onClearSelection}
                  onBlock={day.onBlock}
                  onUnblock={day.onUnblock}
                />
              </div>
            </div>
          </>
        )}

        {schedule.tab === "week" &&
          (week.isLoading ? (
            <p className={styles.message}>{labels.loading}</p>
          ) : (
            <WeeklyHours
              subtitle={week.subtitle}
              rows={week.rows}
              isValid={week.isValid}
              isSaving={week.isSaving}
              onToggleDay={week.onToggleDay}
              onShiftChange={week.onShiftChange}
              onAddShift={week.onAddShift}
              onRemoveShift={week.onRemoveShift}
              onSave={week.onSave}
            />
          ))}

        {schedule.tab === "overrides" && (
          <DateChanges
            rows={overrides.rows}
            minDate={overrides.minDate}
            form={overrides.form}
            isSaving={overrides.isSaving}
            onFormChange={overrides.onFormChange}
            onSubmit={overrides.onSubmit}
            onDelete={overrides.onDelete}
          />
        )}
      </div>

      <Toast message={schedule.toast} show={schedule.showToast} onClose={schedule.onDismissToast} duration={toastDurationMs} />
    </>
  );
}
