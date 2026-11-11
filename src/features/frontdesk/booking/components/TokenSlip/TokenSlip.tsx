import { IconCheck } from "@/components/icons";
import { BOOKING_CONFIG } from "@/config/frontdesk/booking.config";
import type { SlipView } from "../../booking.types";
import styles from "./TokenSlip.module.scss";

type TokenSlipProps = { slip: SlipView; onDone: () => void };

/** The issued token, large enough to read across the counter; prints on its own. */
export function TokenSlip({ slip, onDone }: TokenSlipProps) {
  const labels = BOOKING_CONFIG.slip;

  return (
    <div className={styles.wrap}>
      <div className={styles.slip}>
        <span className={styles.tokenLabel}>{labels.token}</span>
        <span className={styles.token}>{slip.token}</span>
        <dl className={styles.rows}>
          {slip.rows.map((row) => (
            <div key={row.key} className={styles.row}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.footer}>{labels.footer}</p>
      </div>
      {slip.note && (
        <p className={`${styles.note} ${slip.isWarning ? styles.warning : ""}`} role={slip.isWarning ? "alert" : "status"}>
          {!slip.isWarning && <IconCheck className={styles.noteIcon} aria-hidden />}
          {slip.note}
        </p>
      )}
      <div className={styles.actions}>
        <button type="button" className={styles.secondary} onClick={() => window.print()}>
          {labels.print}
        </button>
        <button type="button" className={styles.primary} onClick={onDone}>
          {labels.done}
        </button>
      </div>
    </div>
  );
}
