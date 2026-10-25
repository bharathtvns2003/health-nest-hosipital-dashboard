"use client";

import Link from "next/link";
import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { Pill } from "@/components/doctor/Pill/Pill";
import { IconMic, IconStetho } from "@/components/icons";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { SUMMARY_CONFIG } from "@/config/doctor/summary.config";
import { BpTrendChart } from "./components/BpTrendChart/BpTrendChart";
import { Callout } from "./components/Callout/Callout";
import { InfoList } from "./components/InfoList/InfoList";
import { SummaryCard } from "./components/SummaryCard/SummaryCard";
import { VisitTimeline } from "./components/VisitTimeline/VisitTimeline";
import { VitalsGrid } from "./components/VitalsGrid/VitalsGrid";
import { useSummary } from "./summary.logic";
import styles from "./Summary.module.scss";

export function Summary({ patientId }: { patientId: string }) {
  const { isLoading, error, summary, view, backHref, consultationHref } = useSummary(patientId);
  const { labels } = SUMMARY_CONFIG;

  if (!summary || !view) {
    return (
      <>
        <DoctorHeader title="" backHref={backHref} />
        <p className={isLoading ? styles.message : styles.error}>
          {isLoading ? labels.loading : error}
        </p>
      </>
    );
  }

  return (
    <>
      <DoctorHeader
        title={view.title}
        backHref={backHref}
        actions={
          <Link href={consultationHref} className={styles.start}>
            <IconStetho className={styles.startIcon} />
            {labels.startConsultation}
          </Link>
        }
      >
        <Pill tone="teal">
          {labels.abhaPrefix} {DOCTOR_COMMON_CONFIG.abhaMask} {summary.patient.abhaLast4}
        </Pill>
      </DoctorHeader>

      <div className={styles.page}>
        <div className={styles.callouts}>
          <Callout tone="info">
            <strong>{labels.aiSummary}</strong> {summary.aiSummary}
          </Callout>
          <Callout tone="danger">
            {summary.allergies.length > 0 && (
              <>
                <strong>{labels.allergies}</strong> {view.allergyLine}{" "}
                <em>{labels.allergyWarning}</em>{" "}
              </>
            )}
            {summary.otherAllergies}
          </Callout>
        </div>

        <div className={styles.grid}>
          <div className={styles.column}>
            <SummaryCard
              title={labels.intake}
              aside={
                <Pill tone="teal">
                  <IconMic className={styles.pillIcon} /> {view.intakeChip}
                </Pill>
              }
            >
              <blockquote className={styles.quote}>{summary.intake.text}</blockquote>
              <p className={styles.quoteSource}>{view.intakeSource}</p>
            </SummaryCard>

            <SummaryCard
              title={labels.vitals}
              aside={view.vitalsAlert && <Pill tone="warn">{view.vitalsAlert}</Pill>}
            >
              <VitalsGrid vitals={summary.vitals} />
              <BpTrendChart chart={view.bpChart} />
            </SummaryCard>

            <SummaryCard title={labels.pastVisits} icon="doc">
              <VisitTimeline visits={summary.pastVisits} />
            </SummaryCard>
          </div>

          <div className={styles.column}>
            <SummaryCard title={labels.medicines} icon="pill">
              <InfoList items={view.medicines} icon="pill" />
            </SummaryCard>

            <SummaryCard
              title={labels.labs}
              icon="flask"
              aside={
                <button type="button" className={styles.link}>
                  {labels.viewAll}
                </button>
              }
            >
              <InfoList items={view.labs} icon="flask" />
            </SummaryCard>

            <SummaryCard title={labels.conditions} icon="shield">
              <div className={styles.chips}>
                {summary.conditions.map((condition) => (
                  <span key={condition} className={styles.chip}>
                    {condition}
                  </span>
                ))}
              </div>
              <p className={styles.history}>{summary.history}</p>
            </SummaryCard>

            {view.flags.length > 0 && (
              <SummaryCard title={labels.flags} icon="alert" iconTone="warn">
                <InfoList items={view.flags} icon="alert" tone="warn" />
              </SummaryCard>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
