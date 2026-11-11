"use client";

import { useState } from "react";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Modal } from "@/components/Modal/Modal";
import { BOOKING_CONFIG, BOOKING_STEPS } from "@/config/frontdesk/booking.config";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import { toDateTimeLabel } from "@/utils/frontdesk.utils";
import { fillTemplate } from "@/utils/string.utils";
import type { BookingPreset, ConsentRequest, ExistingVisit, IssueRequest, PatientOption } from "./booking.types";
import { useTokenDialog } from "./booking.hooks";
import { ConsentPanel } from "./components/ConsentPanel/ConsentPanel";
import { DetailsStep } from "./components/DetailsStep/DetailsStep";
import { DoctorStep } from "./components/DoctorStep/DoctorStep";
import { PatientStep } from "./components/PatientStep/PatientStep";
import { Stepper } from "./components/Stepper/Stepper";
import { TokenSlip } from "./components/TokenSlip/TokenSlip";
import styles from "./TokenDialog.module.scss";

type TokenDialogProps = {
  /** Today ("YYYY-MM-DD"), the dialog's first day. */
  today: string;
  preset: BookingPreset;
  onClose: () => void;
  /** VISIT_EXISTS: open the visit the patient already has. */
  onShowVisit: (visit: ExistingVisit) => void;
};

/**
 * Issues a token in three steps (patient by phone, a doctor's sitting, confirm), records consent
 * when the backend asks for it, and ends on the token slip. When moving a patient the first step
 * is already done.
 */
export function TokenDialog({ today, preset, onClose, onShowVisit }: TokenDialogProps) {
  const { booking } = BOOKING_CONFIG;
  const { labels } = FRONTDESK_COMMON;
  const move = preset.move;
  const [stepIndex, setStepIndex] = useState(move ? 1 : 0);
  const [phone, setPhone] = useState("");
  const [isRegistering, setRegistering] = useState(false);
  const [patient, setPatient] = useState<PatientOption | null>(move?.patient ?? null);
  const [date, setDate] = useState(today);
  const [department, setDepartment] = useState("");
  const [doctorId, setDoctorId] = useState<string | null>(preset.doctorId);
  const [sitting, setSitting] = useState<string | null>(null);
  const [isWalkIn, setWalkIn] = useState(!move);
  const [complaint, setComplaint] = useState("");
  const data = useTokenDialog(date);

  // A record registered here becomes the patient (compared by id: the option is rebuilt on every render).
  const registeredId = data.registered?.patientId ?? null;
  const [seenRegisteredId, setSeenRegisteredId] = useState(registeredId);
  if (seenRegisteredId !== registeredId) {
    setSeenRegisteredId(registeredId);
    if (data.registered) {
      setPatient(data.registered);
      setRegistering(false);
    }
  }

  const step = BOOKING_STEPS[stepIndex];
  const doctor = data.doctors.doctors.find((d) => d.staffId === doctorId) ?? null;
  const chosenSitting = doctor?.sittings.find((s) => s.start === sitting) ?? null;
  const canWalkIn = date === today;
  const walkIn = isWalkIn && canWalkIn;
  const isLast = stepIndex === BOOKING_STEPS.length - 1;
  const canContinue = {
    patient: patient !== null,
    doctor: chosenSitting !== null,
    details: !data.issue.isSaving && !data.consent.isNeeded,
  }[step];

  const toRequest = (): IssueRequest | null =>
    patient && doctorId && sitting
      ? {
          patientId: patient.patientId,
          patientName: patient.name,
          doctorId,
          date,
          sittingStart: sitting,
          walkIn,
          chiefComplaint: complaint.trim() || undefined,
          replacesVisitId: move?.visitId ?? null,
        }
      : null;
  const confirm = () => {
    const request = toRequest();
    if (request) data.onIssue(request);
  };
  const consentFor = (base: { method: "DESK_OTP"; code: string } | { method: "DESK_ATTESTED"; reason: string }) => {
    const request = toRequest();
    if (!patient || !request) return;
    const consent: ConsentRequest = { ...base, patientId: patient.patientId, phone: patient.phone, name: patient.name };
    data.onRecordConsent(consent, request);
  };
  const title = move ? fillTemplate(booking.moveTitle, { name: move.patient.name }) : booking.title;

  if (data.slip) {
    return (
      <Modal open title={BOOKING_CONFIG.slip.title} onClose={onClose}>
        <TokenSlip slip={data.slip} onDone={onClose} />
      </Modal>
    );
  }

  return (
    <Modal open wide title={title} onClose={onClose}>
      <p className={styles.subtitle}>{move ? booking.moveSubtitle : booking.subtitle}</p>

      <Stepper
        stepIndex={stepIndex}
        isLocked={(s) => move !== null && s === "patient"}
        onStep={setStepIndex}
      />

      <div className={styles.body}>
        {step === "patient" && (
          <PatientStep
            phone={phone}
            onPhoneChange={setPhone}
            lookup={data.lookup}
            onFind={(value) => {
              setPatient(null);
              setRegistering(false);
              data.onLookup(value);
            }}
            selected={patient}
            onSelect={setPatient}
            isRegistering={isRegistering}
            onRegisteringChange={setRegistering}
            register={data.register}
            onRegister={data.onRegister}
          />
        )}
        {step === "doctor" && (
          <DoctorStep
            today={today}
            date={date}
            onDateChange={(next) => {
              setDate(next);
              setSitting(null);
            }}
            departments={data.departments}
            department={department}
            onDepartmentChange={setDepartment}
            view={data.doctors}
            onRetry={data.onReloadDoctors}
            doctor={doctor}
            onDoctorChange={(id) => {
              setDoctorId(id);
              setSitting(null);
            }}
            sitting={sitting}
            onSittingChange={setSitting}
          />
        )}
        {step === "details" && (
          <>
            <DetailsStep
              summary={{
                patient: patient?.name ?? labels.noValue,
                doctor: doctor?.name ?? labels.noValue,
                sitting: chosenSitting ? toDateTimeLabel(date, chosenSitting.start, today) : labels.noValue,
                nextToken: chosenSitting ? fillTemplate(booking.nextToken, { token: chosenSitting.nextToken }) : labels.noValue,
                kind: booking.kinds[walkIn ? "walkIn" : "phone"],
              }}
              isWalkIn={walkIn}
              canWalkIn={canWalkIn}
              onWalkInChange={setWalkIn}
              complaint={complaint}
              onComplaintChange={setComplaint}
            />
            {data.consent.isNeeded && patient && (
              <ConsentPanel
                patientName={patient.name}
                phone={patient.phone}
                state={data.consent}
                onSendOtp={(recaptchaContainerId) => data.onSendOtp({ phone: patient.phone, recaptchaContainerId })}
                onVerifyOtp={(code) => consentFor({ method: "DESK_OTP", code })}
                onAttest={(reason) => consentFor({ method: "DESK_ATTESTED", reason })}
              />
            )}
            <ErrorMessage message={data.issue.error} />
            {data.issue.isExisting && patient && doctorId && sitting && (
              <button
                type="button"
                className={styles.link}
                onClick={() => onShowVisit({ patientId: patient.patientId, doctorId, date, sittingStart: sitting })}
              >
                {booking.showVisit}
              </button>
            )}
          </>
        )}
      </div>

      <div className={styles.footer}>
        {stepIndex > (move ? 1 : 0) ? (
          <button type="button" className={styles.back} onClick={() => setStepIndex(stepIndex - 1)}>
            {booking.back}
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          className={styles.next}
          disabled={!canContinue}
          onClick={isLast ? confirm : () => setStepIndex(stepIndex + 1)}
        >
          {isLast ? (data.issue.isSaving ? booking.confirming : move ? booking.confirmMove : booking.confirm) : booking.continue}
        </button>
      </div>
    </Modal>
  );
}
