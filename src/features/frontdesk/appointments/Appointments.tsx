"use client";

import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { FrontdeskHeader } from "@/components/frontdesk/FrontdeskHeader/FrontdeskHeader";
import { IconSearch } from "@/components/icons";
import { Toast } from "@/components/Toast/Toast";
import { APPOINTMENTS_CONFIG } from "@/config/frontdesk/appointments.config";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import { TokenDialog } from "@/features/frontdesk/booking";
import { AppointmentTable } from "./components/AppointmentTable/AppointmentTable";
import { DetailsPanel } from "./components/DetailsPanel/DetailsPanel";
import { DoctorsToday } from "./components/DoctorsToday/DoctorsToday";
import { StatCards } from "./components/StatCards/StatCards";
import { Toolbar } from "./components/Toolbar/Toolbar";
import { WeekGrid } from "./components/WeekGrid/WeekGrid";
import { useAppointments, useVisitDetails } from "./appointments.hooks";
import styles from "./Appointments.module.scss";

export function Appointments() {
  const page = useAppointments();
  const details = useVisitDetails(page.selected);
  const { labels, title } = APPOINTMENTS_CONFIG;
  const selectedId = page.selected?.visitId ?? null;

  return (
    <>
      <FrontdeskHeader
        title={title}
        actions={
          <label className={styles.search}>
            <IconSearch className={styles.searchIcon} aria-hidden />
            <input
              type="search"
              className={styles.searchInput}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchLabel}
              value={page.filters.query}
              onChange={(e) => page.onFiltersChange({ query: e.target.value })}
            />
          </label>
        }
      >
        {page.clockLabel && <span className={styles.clock}>{page.clockLabel}</span>}
      </FrontdeskHeader>

      <ErrorMessage message={page.error} variant="banner" className={styles.error} />

      {page.isLoading || !page.today ? (
        <p className={styles.message}>{labels.loading}</p>
      ) : (
        <>
          <StatCards cards={page.stats} />
          <div className={styles.grid}>
            <section className={styles.list}>
              <Toolbar
                viewMode={page.viewMode}
                onViewModeChange={page.onViewModeChange}
                doctors={page.doctorFilters}
                filters={page.filters}
                onFiltersChange={page.onFiltersChange}
                summary={page.filterSummary}
                onBook={page.booking.onOpen}
              />
              {page.viewMode === "list" ? (
                <AppointmentTable
                  rows={page.rows}
                  selectedId={selectedId}
                  onSelect={page.onSelect}
                  onClearFilters={page.filterSummary.isFiltered ? page.filterSummary.onClear : null}
                />
              ) : (
                <WeekGrid days={page.week.days} hours={page.week.hours} selectedId={selectedId} onSelect={page.onSelect} />
              )}
            </section>
            {page.selected && (
              <button
                type="button"
                className={styles.backdrop}
                aria-label={APPOINTMENTS_CONFIG.details.backdrop}
                onClick={() => page.onSelect(null)}
              />
            )}
            <aside className={`${styles.side} ${page.selected ? styles.drawer : ""}`}>
              {page.selected ? (
                <DetailsPanel
                  key={page.selected.visitId}
                  row={page.selected}
                  busyAction={details.busyAction}
                  isSavingPayment={details.isSavingPayment}
                  isSavingVitals={details.isSavingVitals}
                  isUploading={details.isUploading}
                  error={details.error}
                  uploadError={details.uploadError}
                  formKeys={details.formKeys}
                  tests={details.tests}
                  vitals={details.vitals}
                  history={details.history}
                  onSendHistoryOtp={details.onSendHistoryOtp}
                  onHistoryChange={details.onHistoryChange}
                  onMove={page.booking.onMove}
                  onClose={() => page.onSelect(null)}
                  onAction={details.onAction}
                  onPayment={details.onPayment}
                  onSaveVitals={details.onSaveVitals}
                  onUpload={details.onUpload}
                />
              ) : (
                <DoctorsToday view={page.doctorsToday} onRetry={page.onRetryDoctors} onWalkIn={page.booking.onWalkIn} />
              )}
            </aside>
          </div>

          {page.booking.preset && (
            <TokenDialog
              today={page.today}
              preset={page.booking.preset}
              onClose={page.booking.onClose}
              onShowVisit={page.booking.onShowVisit}
            />
          )}
        </>
      )}

      <Toast message={page.toast.message} show={page.toast.show} onClose={page.toast.onClose} duration={FRONTDESK_COMMON.toastMs} />
    </>
  );
}
