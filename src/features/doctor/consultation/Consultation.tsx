"use client";

import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { Pill } from "@/components/doctor/Pill/Pill";
import { IconClock, IconStetho } from "@/components/icons";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { fillTemplate } from "@/utils/string.utils";
import { CompletedCard } from "./components/CompletedCard/CompletedCard";
import { PrescriptionPad } from "./components/PrescriptionPad/PrescriptionPad";
import { PrescriptionUpload } from "./components/PrescriptionUpload/PrescriptionUpload";
import { useConsultation } from "./consultation.logic";
import styles from "./Consultation.module.scss";

export function Consultation({ patientId }: { patientId: string }) {
  const c = useConsultation(patientId);
  const { labels } = CONSULTATION_CONFIG;
  const { separator } = DOCTOR_COMMON_CONFIG;

  if (!c.patient || !c.draft || !c.catalog || !c.view || !c.doctor) {
    return (
      <>
        <DoctorHeader title="" backHref={c.backHref} actions={null} />
        <p className={c.isLoading ? styles.message : styles.error}>
          {c.isLoading ? labels.loading : c.error}
        </p>
      </>
    );
  }

  return (
    <>
      <DoctorHeader title={c.view.title} backHref={c.backHref} actions={null}>
        <Pill tone={c.isCompleted ? "good" : "warn"}>
          <IconClock className={styles.pillIcon} />
          {c.isCompleted ? labels.completed : labels.inProgress}
          {separator}
          {c.clock}
        </Pill>
      </DoctorHeader>

      <div className={styles.page}>
        {c.isCompleted ? (
          <CompletedCard duration={c.clock} dashboardHref={c.dashboardHref} />
        ) : (
          <div className={styles.grid}>
            <PrescriptionPad
              doctor={c.doctor}
              patient={c.patient}
              ageSex={c.view.ageSex}
              padDate={c.view.padDate}
              draft={c.draft}
              catalog={c.catalog}
              minFollowUp={c.minFollowUp}
              strengthOptions={c.strengthOptions}
              onAddDiagnosis={c.onAddDiagnosis}
              onRemoveDiagnosis={c.onRemoveDiagnosis}
              onAddMedicine={c.onAddMedicine}
              onEditMedicine={c.onEditMedicine}
              onRemoveMedicine={c.onRemoveMedicine}
              onAddInvestigation={c.onAddInvestigation}
              onRemoveInvestigation={c.onRemoveInvestigation}
              onAdviceChange={c.onAdviceChange}
              onFollowUpChange={c.onFollowUpChange}
            />

            <div className={styles.side}>
              <section className={`${styles.card} ${styles.timer}`}>
                <div className={styles.eyebrow}>{labels.timer}</div>
                <div className={styles.clock}>{c.clock}</div>
                <div className={styles.live}>
                  <span className={styles.liveDot} /> {c.view.liveLabel}
                </div>
              </section>

              <section className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3 className={styles.cardTitle}>{labels.offlineTitle}</h3>
                  <Pill tone="muted">{labels.optional}</Pill>
                </div>
                <p className={styles.help}>{labels.offlineHelp}</p>
                <PrescriptionUpload onUpload={c.onAttachOffline} onRemove={c.onRemoveOffline} />
                {c.hasOfflinePrescription && (
                  <p className={styles.attached}>{labels.offlineAttached}</p>
                )}
              </section>

              <section className={styles.card}>
                <div className={styles.eyebrow}>{labels.prescribedBy}</div>
                <div className={styles.signName}>{c.doctor.name}</div>
                <div className={styles.signMeta}>
                  {fillTemplate(labels.digitallySigned, { specialty: c.doctor.specialty })}
                </div>
              </section>

              <button
                type="button"
                onClick={c.onComplete}
                disabled={c.isSaving}
                className={styles.complete}
              >
                <IconStetho className={styles.completeIcon} />
                {c.isSaving ? labels.completing : labels.complete}
              </button>
              {c.error && <p className={styles.error}>{c.error}</p>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
