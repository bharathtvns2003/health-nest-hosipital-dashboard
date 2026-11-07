"use client";

import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { Pill } from "@/components/doctor/Pill/Pill";
import { IconClock, IconHistory, IconStetho } from "@/components/icons";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { CompleteDialog } from "./components/CompleteDialog/CompleteDialog";
import { CompletedCard } from "./components/CompletedCard/CompletedCard";
import { CompletingOverlay } from "./components/CompletingOverlay/CompletingOverlay";
import { HistoryPanel } from "./components/HistoryPanel/HistoryPanel";
import { MedicationList } from "./components/MedicationList/MedicationList";
import { OfflineRxCard } from "./components/OfflineRxCard/OfflineRxCard";
import { PrescriptionPad } from "./components/PrescriptionPad/PrescriptionPad";
import { useConsultation } from "./consultation.hooks";
import styles from "./Consultation.module.scss";

export function Consultation({ consultationId }: { consultationId: string }) {
  const c = useConsultation(consultationId);
  const { labels } = CONSULTATION_CONFIG;
  const view = c.view;

  if (!view) {
    return (
      <>
        <DoctorHeader title="" backHref={c.backHref} actions={null} />
        <p className={c.error ? styles.error : styles.message}>{c.error ?? labels.loading}</p>
      </>
    );
  }

  return (
    <>
      <DoctorHeader
        title={view.title}
        backHref={c.backHref}
        actions={
          c.isLive ? <span className={c.isSaveFailed ? styles.saveFailed : styles.saveState}>{c.saveLabel}</span> : null
        }
      >
        <Pill tone={c.isLive ? "warn" : "good"}>
          <IconClock className={styles.pillIcon} aria-hidden />
          {c.isLive ? labels.inProgress : labels.completed}
          {DOCTOR_COMMON_CONFIG.separator}
          {c.clock}
        </Pill>
      </DoctorHeader>

      <div className={styles.page}>
        {view.completed ? (
          <CompletedCard view={view.completed} dashboardHref={c.dashboardHref} next={c.nextPatient} />
        ) : (
          <>
            <ErrorMessage
              message={c.saveError ?? c.completeError}
              variant="banner"
              className={styles.errorBanner}
              onDismiss={c.onDismissError}
              dismissLabel={labels.dismiss}
              dismissGlyph={labels.removeGlyph}
            />
            <div className={styles.grid}>
              <PrescriptionPad
                letterhead={c.letterhead}
                padDate={view.padDate}
                patient={{
                  name: view.patientName,
                  ageSex: view.ageSex,
                  bloodGroup: view.bloodGroup,
                  vitalsLine: view.vitalsLine,
                  allergies: view.allergies,
                }}
                noteValue={c.noteValue}
                onNoteChange={c.onNoteChange}
                onNoteCommit={c.onNoteCommit}
                diagnoses={view.diagnoses}
                investigations={view.investigations}
                minFollowUp={c.minFollowUp}
                sinceSuggestion={c.isLive ? c.sinceSuggestion : null}
                onUseSince={c.onUseSince}
                canAddMedicine={c.canAddMedicine}
                onAddMedicine={c.onStartDraft}
                onAddDiagnosis={c.onAddDiagnosis}
                onRemoveDiagnosis={c.onRemoveDiagnosis}
                onAddInvestigation={c.onAddInvestigation}
                onRemoveInvestigation={c.onRemoveInvestigation}
                medications={
                  <MedicationList
                    medicines={view.medicines}
                    draft={c.draft}
                    draftWarning={c.draftWarning}
                    draftStrengths={c.draftStrengths}
                    draftSubmit={{
                      label: c.draftWarning ? CONSULTATION_CONFIG.allergy.addAnyway : labels.addToPrescription,
                      disabled: !c.canAddDraft,
                    }}
                    repeat={c.repeat}
                    repeatNote={c.repeatNote}
                    handwritten={c.handwritten}
                    disabled={!c.isLive}
                    strengthsOf={c.strengthsOf}
                    optionsFor={c.search.optionsFor}
                    noteFor={c.search.noteFor}
                    onQuery={c.search.onQuery}
                    onCloseSearch={c.search.onClose}
                    onEdit={c.onEditMedicine}
                    onPick={c.onPickMedicine}
                    onRemove={c.onRemoveMedicine}
                    onDraftChange={c.onDraftChange}
                    onDraftPick={c.onDraftPick}
                    onDiscardDraft={c.onDiscardDraft}
                    onAddDraft={c.onAddDraft}
                  />
                }
              />

              <div className={styles.side}>
                <section className={`${styles.card} ${styles.timer}`}>
                  <div className={styles.eyebrow}>{labels.timer}</div>
                  <div className={styles.clock}>{c.clock}</div>
                  <div className={styles.live}>
                    <span className={styles.liveDot} /> {view.liveLabel}
                  </div>
                </section>

                <section className={styles.card}>
                  <h3 className={styles.cardTitle}>
                    <IconHistory className={styles.cardIcon} aria-hidden /> {labels.historyTitle}
                  </h3>
                  <p className={styles.help}>{labels.historyHelp}</p>
                  <button type="button" onClick={c.history.onOpen} className={styles.outline}>
                    {labels.openHistory}
                  </button>
                </section>

                <OfflineRxCard
                  handwritten={c.handwritten}
                  canUpload={c.canUploadRx}
                  files={c.rxFiles}
                  isUploading={c.isUploadingRx}
                  onFilesChange={c.onRxFilesChange}
                  onUpload={c.onUploadRx}
                />

                <section className={styles.card}>
                  <div className={styles.eyebrow}>{labels.prescribedBy}</div>
                  <div className={styles.signName}>{c.letterhead.name}</div>
                  <div className={styles.signMeta}>{c.letterhead.signatureMeta}</div>
                </section>

                <button type="button" onClick={c.onAskComplete} disabled={c.isCompleting || c.draft !== null} className={styles.complete}>
                  <IconStetho className={styles.completeIcon} aria-hidden />
                  {labels.complete}
                </button>
                {c.draft && <p className={styles.hint}>{labels.finishDraftFirst}</p>}
              </div>
            </div>
          </>
        )}
      </div>

      <HistoryPanel
        open={c.history.isOpen}
        tab={c.history.tab}
        gate={c.history.gate}
        isLoading={c.history.isLoading}
        error={c.history.error}
        prescriptions={c.history.prescriptions}
        tests={c.history.tests}
        viewer={c.history.viewer}
        onClose={c.history.onClose}
        onTab={c.history.onTab}
        onViewPages={c.history.onViewPages}
        onViewReport={c.history.onViewReport}
        onPage={c.history.onPage}
        onBack={c.history.onBack}
      />
      <CompleteDialog
        open={c.isConfirming}
        summary={view.completeSummary}
        onCancel={c.onCancelComplete}
        onConfirm={c.onComplete}
      />
      {c.isCompleting && <CompletingOverlay />}
    </>
  );
}
