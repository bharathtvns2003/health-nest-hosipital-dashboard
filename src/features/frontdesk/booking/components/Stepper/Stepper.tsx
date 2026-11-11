import { IconCheck } from "@/components/icons";
import { BOOKING_CONFIG, BOOKING_STEPS } from "@/config/frontdesk/booking.config";
import type { BookingStep } from "../../booking.types";
import { toStepLabel } from "../../booking.utils";
import styles from "./Stepper.module.scss";

type StepperProps = {
  stepIndex: number;
  /** A finished step that can't be reopened (a moved patient's own step). */
  isLocked: (step: BookingStep) => boolean;
  onStep: (index: number) => void;
};

/** The dialog's steps; a finished one can be reopened unless it is locked. */
export function Stepper({ stepIndex, isLocked, onStep }: StepperProps) {
  const { steps } = BOOKING_CONFIG.booking;
  return (
    <ol className={styles.stepper}>
      {BOOKING_STEPS.map((s, i) => {
        const isDone = i < stepIndex;
        return (
          <li
            key={s}
            className={`${styles.stepItem} ${i === stepIndex ? styles.active : ""} ${isDone ? styles.done : ""}`}
            aria-current={i === stepIndex ? "step" : undefined}
          >
            {isDone && !isLocked(s) ? (
              <button type="button" className={styles.stepButton} aria-label={toStepLabel(steps[s])} onClick={() => onStep(i)}>
                <span className={styles.stepCircle} aria-hidden>
                  <IconCheck className={styles.stepCheck} />
                </span>
                <span className={styles.stepLabel}>{steps[s]}</span>
              </button>
            ) : (
              <>
                <span className={styles.stepCircle} aria-hidden>
                  {isDone ? <IconCheck className={styles.stepCheck} /> : i + 1}
                </span>
                <span className={styles.stepLabel}>{steps[s]}</span>
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}
