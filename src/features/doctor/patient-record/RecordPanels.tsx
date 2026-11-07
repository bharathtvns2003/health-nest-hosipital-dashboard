"use client";

import type { ReactNode } from "react";
import { InvestigationList } from "@/components/doctor/InvestigationList/InvestigationList";
import { Pill } from "@/components/doctor/Pill/Pill";
import { PrescriptionTimeline } from "@/components/doctor/PrescriptionTimeline/PrescriptionTimeline";
import { SectionCard } from "@/components/doctor/SectionCard/SectionCard";
import { IconPlus } from "@/components/icons";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import { AllergyCallout } from "./components/AllergyCallout/AllergyCallout";
import { AllergyForm } from "./components/AllergyForm/AllergyForm";
import { BpTrendChart } from "./components/BpTrendChart/BpTrendChart";
import { ConditionList } from "./components/ConditionList/ConditionList";
import { PatientFacts } from "./components/PatientFacts/PatientFacts";
import { ReportForm } from "./components/ReportForm/ReportForm";
import { VitalsForm } from "./components/VitalsForm/VitalsForm";
import { VitalsGrid } from "./components/VitalsGrid/VitalsGrid";
import type { PatientRecordView } from "./patient-record.types";
import styles from "./RecordPanels.module.scss";

type RecordPanelsProps = {
  record: PatientRecordView;
  /** Shown first in the main column (e.g. the visit's reason on the summary page). */
  children?: ReactNode;
};

/** The doctor's view of a patient's record, with its three dialogs. Used by the visit summary and the record page. */
export function RecordPanels({ record, children }: RecordPanelsProps) {
  const { labels, investigation } = PATIENT_RECORD_CONFIG;
  const { view, dialog } = record;
  const hasBpAlert = view.vitalTiles.some((t) => t.flagged);

  return (
    <>
      <AllergyCallout allergies={view.allergies} onAdd={record.onOpenAllergy} />

      <div className={styles.grid}>
        <div className={styles.column}>
          {children}

          <SectionCard
            title={labels.vitals}
            subtitle={view.vitalsRecordedLabel}
            aside={
              <div className={styles.aside}>
                {hasBpAlert && <Pill tone="warn">{labels.bpElevated}</Pill>}
                <button type="button" onClick={record.onOpenVitals} className={styles.outline}>
                  <IconPlus className={styles.buttonIcon} aria-hidden /> {labels.recordVitals}
                </button>
              </div>
            }
          >
            {record.latestVitals ? (
              <VitalsGrid tiles={view.vitalTiles} />
            ) : (
              <p className={styles.empty}>{record.isVitalsLoading ? labels.loadingVitals : labels.noVitals}</p>
            )}
            {view.bpChart.bars.length >= 2 && <BpTrendChart chart={view.bpChart} />}
          </SectionCard>

          <SectionCard title={labels.prescriptions} icon="doc">
            {record.isPrescriptionsLoading ? null : view.prescriptions.length ? (
              <PrescriptionTimeline entries={view.prescriptions} />
            ) : (
              <p className={styles.empty}>{labels.noPrescriptions}</p>
            )}
          </SectionCard>
        </div>

        <div className={styles.column}>
          <SectionCard title={labels.details} icon="user">
            <PatientFacts facts={view.facts} />
          </SectionCard>

          <SectionCard title={labels.conditions} icon="shield">
            <ConditionList rows={view.conditions} />
          </SectionCard>

          <SectionCard title={labels.tests} icon="flask">
            {record.isInvestigationsLoading ? null : view.investigations.length ? (
              <InvestigationList
                rows={view.investigations}
                onOpenReport={record.onOpenReport}
                onUpload={record.onOpenUpload}
                uploadLabel={investigation.uploadReport}
              />
            ) : (
              <p className={styles.empty}>{labels.noTests}</p>
            )}
          </SectionCard>
        </div>
      </div>

      {dialog === "allergy" && (
        <AllergyForm
          isSaving={record.allergySave.isSaving}
          error={record.allergySave.error}
          onSave={record.onSaveAllergy}
          onClose={record.onCloseDialog}
        />
      )}
      {dialog === "vitals" && (
        <VitalsForm
          fields={record.fields}
          forVisit={record.appointmentId !== null}
          isSaving={record.vitalsSave.isSaving}
          error={record.vitalsSave.error}
          onSave={record.onSaveVitals}
          onClose={record.onCloseDialog}
        />
      )}
      {dialog !== null && typeof dialog === "object" && (
        <ReportForm
          testName={dialog.name}
          isSaving={record.reportUpload.isSaving}
          error={record.reportUpload.error}
          onUpload={(files) => record.onUploadReport(dialog.investigationId, files)}
          onClose={record.onCloseDialog}
        />
      )}
    </>
  );
}
