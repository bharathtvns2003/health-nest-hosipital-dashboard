"use client";

import { useId, useState } from "react";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { APPOINTMENTS_CONFIG } from "@/config/frontdesk/appointments.config";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import { fillTemplate } from "@/utils/string.utils";
import type { FormState, HistoryChange } from "../../appointments.types";
import styles from "./HistoryConsent.module.scss";

type HistoryConsentProps = {
  phoneLabel: string;
  state: FormState & { isSendingOtp: boolean; isOtpSent: boolean };
  /** `recaptchaContainerId` hosts Firebase's invisible reCAPTCHA. */
  onSendOtp: (recaptchaContainerId: string) => void;
  onChange: (change: HistoryChange) => void;
};

/**
 * Whether the doctor may see the patient's records from other hospitals (contract §7.1): the
 * desk turns it on only with the patient's OTP, and may turn it off when the patient asks.
 */
export function HistoryConsent({ phoneLabel, state, onSendOtp, onChange }: HistoryConsentProps) {
  const labels = APPOINTMENTS_CONFIG.history;
  const recaptchaId = useId().replace(/:/g, "");
  const [code, setCode] = useState("");
  const [isTurningOff, setTurningOff] = useState(false);
  const [reason, setReason] = useState<string>(labels.offReasonDefault);
  const isBusy = state.isSaving || state.isSendingOtp;

  return (
    <div className={styles.box}>
      <h3 className={styles.title}>{labels.title}</h3>
      <p className={styles.body}>{labels.body}</p>

      <div className={styles.row}>
        <button type="button" className={styles.secondary} disabled={isBusy} onClick={() => onSendOtp(recaptchaId)}>
          {state.isSendingOtp ? labels.sending : fillTemplate(state.isOtpSent ? labels.resend : labels.send, { phone: phoneLabel })}
        </button>
        <button type="button" className={styles.ghost} disabled={isBusy} onClick={() => setTurningOff(!isTurningOff)}>
          {labels.turnOff}
        </button>
      </div>

      {state.isOtpSent && (
        <div className={styles.row}>
          <input
            className={styles.input}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label={labels.code}
            placeholder={labels.codePlaceholder}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button
            type="button"
            className={styles.primary}
            disabled={isBusy || code.trim() === ""}
            onClick={() => onChange({ action: "GRANTED", code: code.trim() })}
          >
            {state.isSaving ? labels.saving : labels.turnOn}
          </button>
        </div>
      )}

      {isTurningOff && (
        <div className={styles.row}>
          <input
            className={styles.input}
            aria-label={labels.offReason}
            maxLength={FRONTDESK_COMMON.consentReasonMax}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <button
            type="button"
            className={styles.primary}
            disabled={isBusy || reason.trim() === ""}
            onClick={() => onChange({ action: "REVOKED", reason: reason.trim() })}
          >
            {state.isSaving ? labels.saving : labels.confirmOff}
          </button>
        </div>
      )}
      <div id={recaptchaId} />
      <ErrorMessage message={state.error} />
    </div>
  );
}
