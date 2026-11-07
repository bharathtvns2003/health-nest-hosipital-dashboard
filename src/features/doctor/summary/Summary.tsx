"use client";

import Link from "next/link";
import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { Callout } from "@/components/doctor/Callout/Callout";
import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { Pill } from "@/components/doctor/Pill/Pill";
import { SectionCard } from "@/components/doctor/SectionCard/SectionCard";
import { IconStetho } from "@/components/icons";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { SUMMARY_CONFIG } from "@/config/doctor/summary.config";
import { RecordPanels } from "@/features/doctor/patient-record";
import { MitraCallout } from "./components/MitraCallout/MitraCallout";
import { useSummary } from "./summary.hooks";
import styles from "./Summary.module.scss";

/** Before (and during) a consultation: Mitra, the reason for the visit, and the patient's record. */
export function Summary({ appointmentId }: { appointmentId: string }) {
  const summary = useSummary(appointmentId);
  const { labels } = SUMMARY_CONFIG;
  const status = summary.appointment ? DOCTOR_COMMON_CONFIG.appointmentStatuses[summary.appointment.status] : null;

  const action = summary.canStart ? (
    <button type="button" onClick={summary.onStart} disabled={summary.isStarting} className={styles.start}>
      <IconStetho className={styles.startIcon} aria-hidden />
      {summary.isStarting ? labels.starting : labels.startConsultation}
    </button>
  ) : summary.canResume && summary.resumeHref ? (
    <Link href={summary.resumeHref} className={styles.start}>
      <IconStetho className={styles.startIcon} aria-hidden />
      {labels.resumeConsultation}
    </Link>
  ) : null;

  return (
    <>
      <DoctorHeader title={summary.title} backHref={summary.backHref} actions={action}>
        {status && <Pill tone={status.tone}>{status.label}</Pill>}
      </DoctorHeader>

      <div className={styles.page}>
        <ErrorMessage message={summary.error} className={styles.error} />
        <ErrorMessage message={summary.startError} className={styles.error} />
        {summary.isLoading && <p className={styles.message}>{labels.loading}</p>}
        {summary.resumeElsewhere && (
          <div className={styles.notice}>
            <Callout tone="neutral">{summary.resumeElsewhere}</Callout>
          </div>
        )}

        {summary.notCheckedIn ? (
          <div className={styles.stack}>
            <Callout tone="neutral">{summary.notCheckedIn}</Callout>
            {summary.reason && (
              <SectionCard title={labels.reason} subtitle={summary.reason.meta}>
                <p className={styles.reason}>{summary.reason.complaint}</p>
              </SectionCard>
            )}
          </div>
        ) : (
          summary.appointment && (
            <div className={styles.stack}>
              <MitraCallout mitra={summary.mitra} />
              {summary.record.error ? (
                <ErrorMessage message={summary.record.error} className={styles.error} />
              ) : (
                <RecordPanels record={summary.record}>
                  {summary.reason && (
                    <SectionCard title={labels.reason} subtitle={summary.reason.meta}>
                      <p className={styles.reason}>{summary.reason.complaint}</p>
                    </SectionCard>
                  )}
                </RecordPanels>
              )}
            </div>
          )
        )}
      </div>
    </>
  );
}
