"use client";

import { useState } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { IconActivity } from "@/components/icons";
import { Pill } from "@/components/Pill/Pill";
import { APPOINTMENTS_CONFIG } from "@/config/frontdesk/appointments.config";
import type {
  FormState,
  HistoryChange,
  OrderedTest,
  PaymentBody,
  RecordedVitalsView,
  SavedForm,
  UploadKind,
  VisitAction,
  VisitRow,
  VitalFieldView,
} from "../../appointments.types";
import { toConfirmLabel } from "../../appointments.utils";
import { HistoryConsent } from "../HistoryConsent/HistoryConsent";
import { PapersSection } from "../PapersSection/PapersSection";
import { PaymentBox } from "../PaymentBox/PaymentBox";
import { VitalsForm } from "../VitalsForm/VitalsForm";
import styles from "./DetailsPanel.module.scss";

type DetailsPanelProps = {
  row: VisitRow;
  busyAction: boolean;
  isSavingPayment: boolean;
  isSavingVitals: boolean;
  isUploading: boolean;
  error: string | null;
  /** Files refused before sending. */
  uploadError: string | null;
  /** Per-form keys: a form resets only when its own save went through. */
  formKeys: Record<SavedForm, number>;
  tests: { isLoading: boolean; error: string | null; tests: OrderedTest[] };
  vitals: { fields: VitalFieldView[]; isLoading: boolean; recorded: RecordedVitalsView[] };
  history: FormState & { isSendingOtp: boolean; isOtpSent: boolean };
  onSendHistoryOtp: (row: VisitRow, recaptchaContainerId: string) => void;
  onHistoryChange: (row: VisitRow, change: HistoryChange) => void;
  /** Another sitting for this patient (token dialog, then the old visit is cancelled). */
  onMove: (row: VisitRow) => void;
  onClose: () => void;
  onAction: (row: VisitRow, action: VisitAction) => void;
  onPayment: (row: VisitRow, body: PaymentBody) => void;
  onSaveVitals: (row: VisitRow, values: Record<string, string>) => void;
  onUpload: (row: VisitRow, kind: UploadKind, files: File[], investigationId?: string) => void;
};

/** The selected visit: patient, token, doctor, the fee box, vitals, papers and the desk's moves. */
export function DetailsPanel({
  row,
  busyAction,
  isSavingPayment,
  isSavingVitals,
  isUploading,
  error,
  uploadError,
  formKeys,
  tests,
  vitals,
  history,
  onSendHistoryOtp,
  onHistoryChange,
  onMove,
  onClose,
  onAction,
  onPayment,
  onSaveVitals,
  onUpload,
}: DetailsPanelProps) {
  const labels = APPOINTMENTS_CONFIG.details;
  // No-show, cancel and desk completion can't be undone, so they ask first.
  const [confirming, setConfirming] = useState<Exclude<VisitAction, "checkIn"> | null>(null);
  const run = (action: VisitAction) => {
    if (action !== "checkIn" && confirming !== action) {
      setConfirming(action);
      return;
    }
    setConfirming(null);
    onAction(row, action);
  };

  return (
    <section className={styles.panel} aria-label={labels.title}>
      <div className={styles.header}>
        <h2 className={styles.title}>{labels.title}</h2>
        <button type="button" className={styles.close} aria-label={labels.close} onClick={onClose}>
          ×
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.patient}>
          <span className={styles.token}>{row.tokenLabel}</span>
          <Avatar name={row.patientName} seed={row.patientId} />
          <div className={styles.patientText}>
            <div className={styles.name}>{row.patientName}</div>
            <div className={styles.meta}>{row.ageGender}</div>
          </div>
          <Pill tone={row.statusTone}>{row.statusLabel}</Pill>
        </div>

        <div className={styles.facts}>
          <div className={styles.fact}>
            <div className={styles.factLabel}>{labels.dateTime}</div>
            <div className={styles.factValue}>{row.dateTimeLabel}</div>
            {row.checkedInLabel && <div className={styles.meta}>{row.checkedInLabel}</div>}
          </div>
          <div className={styles.fact}>
            <div className={styles.factLabel}>{labels.booking}</div>
            <div className={styles.factValue}>{row.bookingLabel}</div>
          </div>
          <div className={styles.fact}>
            <div className={styles.factLabel}>{labels.phone}</div>
            <div className={styles.factValue}>{row.phone}</div>
          </div>
        </div>

        <div className={styles.doctor}>
          <span className={styles.dot} aria-hidden />
          <div>
            <div className={styles.doctorName}>{row.doctorName}</div>
            <div className={styles.meta}>{row.departmentName}</div>
          </div>
        </div>

        <PaymentBox key={`payment-${formKeys.payment}`} payment={row.payment} isSaving={isSavingPayment} onSave={(body) => onPayment(row, body)} />

        <div>
          <h3 className={styles.sectionTitle}>
            <IconActivity className={styles.sectionIcon} aria-hidden />
            {labels.vitalsTitle}
          </h3>
          <VitalsForm
            key={`vitals-${formKeys.vitals}`}
            fields={vitals.fields}
            recorded={vitals.recorded}
            isLoadingRecorded={vitals.isLoading}
            canRecord={row.canLogVitals}
            isSaving={isSavingVitals}
            onSave={(values) => onSaveVitals(row, values)}
          />
        </div>

        <HistoryConsent
          key={`history-${formKeys.history}`}
          phoneLabel={row.phone}
          state={history}
          onSendOtp={(id) => onSendHistoryOtp(row, id)}
          onChange={(change) => onHistoryChange(row, change)}
        />

        <PapersSection
          canUploadPast={row.canUploadPast}
          canUploadPrescription={row.canUploadPrescription}
          tests={row.hasOrderedTests ? tests : null}
          isUploading={isUploading}
          uploadError={uploadError}
          onUpload={(kind, files, investigationId) => onUpload(row, kind, files, investigationId)}
        />

        <ErrorMessage message={error} />
      </div>

      {(row.actions.length > 0 || row.canMove) && (
        <div className={styles.footer}>
          {confirming ? (
            <>
              <p className={styles.confirm} role="alert">
                {toConfirmLabel(confirming, row)}
              </p>
              <div className={styles.buttons}>
                <button type="button" className={styles.secondary} onClick={() => setConfirming(null)}>
                  {labels.confirm.no}
                </button>
                <button type="button" className={styles.danger} disabled={busyAction} onClick={() => run(confirming)}>
                  {busyAction ? labels.busy : labels.confirm.yes}
                </button>
              </div>
            </>
          ) : (
            <div className={styles.buttons}>
              {row.actions.map((action) => (
                <button
                  key={action}
                  type="button"
                  className={action === "checkIn" ? styles.primary : styles.secondary}
                  disabled={busyAction}
                  onClick={() => run(action)}
                >
                  {busyAction && action === "checkIn" ? labels.busy : labels.actions[action]}
                </button>
              ))}
              {row.canMove && (
                <button type="button" className={styles.secondary} disabled={busyAction} onClick={() => onMove(row)}>
                  {labels.move}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
