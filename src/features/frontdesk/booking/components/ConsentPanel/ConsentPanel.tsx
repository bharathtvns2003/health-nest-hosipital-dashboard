"use client";

import { useId, useState } from "react";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { IconShield } from "@/components/icons";
import { BOOKING_CONFIG } from "@/config/frontdesk/booking.config";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import { fillTemplate } from "@/utils/string.utils";
import { toDisplayPhone } from "@/utils/phone.utils";
import type { FormState } from "../../booking.types";
import styles from "./ConsentPanel.module.scss";

type ConsentPanelProps = {
  patientName: string;
  /** E.164: the phone the record is on, where the OTP goes. */
  phone: string;
  state: FormState & { isNeeded: boolean; isOtpSent: boolean; isSendingOtp: boolean };
  /** `recaptchaContainerId` hosts Firebase's invisible reCAPTCHA. */
  onSendOtp: (recaptchaContainerId: string) => void;
  onVerifyOtp: (code: string) => void;
  onAttest: (reason: string) => void;
};

/**
 * Shown when a token was refused for want of consent (contract §7.1): by the OTP the patient
 * reads out, or ticked by the desk with a reason when they have no phone with them.
 */
export function ConsentPanel({ patientName, phone, state, onSendOtp, onVerifyOtp, onAttest }: ConsentPanelProps) {
  const labels = BOOKING_CONFIG.consent;
  const recaptchaId = useId().replace(/:/g, "");
  const [code, setCode] = useState("");
  const [reason, setReason] = useState<string>(labels.reasonDefault);
  const [agreed, setAgreed] = useState(false);
  const isBusy = state.isSaving || state.isSendingOtp;

  return (
    <div className={styles.panel} role="region" aria-label={labels.title}>
      <h3 className={styles.title}>
        <IconShield className={styles.icon} aria-hidden />
        {labels.title}
      </h3>
      <p className={styles.body}>{fillTemplate(labels.body, { name: patientName })}</p>

      <div className={styles.option}>
        <span className={styles.label}>{fillTemplate(labels.otp, { phone: toDisplayPhone(phone) })}</span>
        <div className={styles.row}>
          <button type="button" className={styles.secondary} disabled={isBusy} onClick={() => onSendOtp(recaptchaId)}>
            {state.isSendingOtp ? labels.sendingOtp : state.isOtpSent ? labels.resendOtp : labels.sendOtp}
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
            <button type="button" className={styles.primary} disabled={isBusy || code.trim() === ""} onClick={() => onVerifyOtp(code.trim())}>
              {state.isSaving ? labels.verifying : labels.verify}
            </button>
          </div>
        )}
        <div id={recaptchaId} />
      </div>

      <div className={styles.option}>
        <span className={styles.label}>{labels.attested}</span>
        <label className={styles.field}>
          <span className={styles.small}>{labels.reason}</span>
          <input
            className={styles.input}
            maxLength={FRONTDESK_COMMON.consentReasonMax}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          {labels.agree}
        </label>
        <button
          type="button"
          className={styles.primary}
          disabled={isBusy || !agreed || reason.trim() === ""}
          onClick={() => onAttest(reason.trim())}
        >
          {state.isSaving ? labels.recording : labels.record}
        </button>
      </div>

      <ErrorMessage message={state.error} />
    </div>
  );
}
