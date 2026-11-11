"use client";

import { useId, useState } from "react";
import { Pill } from "@/components/Pill/Pill";
import { Select } from "@/components/frontdesk/Select/Select";
import { APPOINTMENTS_CONFIG, FREE_REASONS, PAYMENT_MODES } from "@/config/frontdesk/appointments.config";
import type { FreeReason, PaymentBody, PaymentView } from "../../appointments.types";
import { toPaise } from "../../appointments.utils";
import styles from "./PaymentBox.module.scss";

type PaymentBoxProps = {
  payment: PaymentView;
  isSaving: boolean;
  onSave: (body: PaymentBody) => void;
};

/** The fee box (contract §9): paid by cash or UPI, free with a reason, refunded, or back to unpaid. */
export function PaymentBox({ payment, isSaving, onSave }: PaymentBoxProps) {
  const labels = APPOINTMENTS_CONFIG.payment;
  const { paymentModes, freeReasons } = APPOINTMENTS_CONFIG;
  const amountId = useId();
  const [amount, setAmount] = useState(payment.feeRupees);
  const [freeReason, setFreeReason] = useState<FreeReason>(FREE_REASONS[0]);
  const feePaise = toPaise(amount);

  return (
    <div className={styles.box}>
      <div className={styles.head}>
        <h3 className={styles.title}>{labels.title}</h3>
        <span className={styles.amount}>{payment.amount ?? labels.noFee}</span>
        <Pill tone={payment.tone}>{payment.label}</Pill>
      </div>
      {payment.detail && <p className={styles.detail}>{payment.detail}</p>}

      <div className={styles.row}>
        <label className={styles.field} htmlFor={amountId}>
          <span className={styles.label}>{labels.amount}</span>
          <input
            id={amountId}
            className={styles.input}
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <div className={styles.field}>
          <span className={styles.label}>{labels.paidBy}</span>
          <div className={styles.buttons}>
            {PAYMENT_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                className={styles.primary}
                disabled={isSaving || feePaise === null}
                onClick={() => feePaise !== null && onSave({ status: "PAID", mode, feePaise })}
              >
                {paymentModes[mode]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>{labels.freeReason}</span>
          <Select variant="compact" value={freeReason} onChange={(e) => setFreeReason(e.target.value as FreeReason)}>
            {FREE_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {freeReasons[reason]}
              </option>
            ))}
          </Select>
        </label>
        <button type="button" className={styles.secondary} disabled={isSaving} onClick={() => onSave({ status: "FREE", freeReason })}>
          {labels.markFree}
        </button>
      </div>

      {payment.status !== "UNPAID" && (
        <div className={styles.buttons}>
          {payment.status === "PAID" && (
            <button type="button" className={styles.secondary} disabled={isSaving} onClick={() => onSave({ status: "REFUNDED" })}>
              {labels.refund}
            </button>
          )}
          <button type="button" className={styles.ghost} disabled={isSaving} onClick={() => onSave({ status: "UNPAID" })}>
            {labels.unpaid}
          </button>
        </div>
      )}
      {isSaving && <p className={styles.detail} aria-live="polite">{labels.saving}</p>}
    </div>
  );
}
