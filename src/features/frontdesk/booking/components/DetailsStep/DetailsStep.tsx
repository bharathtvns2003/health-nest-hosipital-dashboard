import { IconPhone, IconUser } from "@/components/icons";
import { BOOKING_CONFIG } from "@/config/frontdesk/booking.config";
import styles from "./DetailsStep.module.scss";

const KINDS = [
  { id: "walkIn", isWalkIn: true, Icon: IconUser },
  { id: "phone", isWalkIn: false, Icon: IconPhone },
] as const;

type DetailsStepProps = {
  summary: { patient: string; doctor: string; sitting: string; nextToken: string; kind: string };
  isWalkIn: boolean;
  /** A walk-in token is only for today (contract §8.1). */
  canWalkIn: boolean;
  onWalkInChange: (isWalkIn: boolean) => void;
  complaint: string;
  onComplaintChange: (complaint: string) => void;
};

/** Step 3: what is being issued, how the patient booked, and why they are coming. */
export function DetailsStep({ summary, isWalkIn, canWalkIn, onWalkInChange, complaint, onComplaintChange }: DetailsStepProps) {
  const { booking, complaintMax } = BOOKING_CONFIG;
  const rows = [
    { key: "patient", value: summary.patient },
    { key: "doctor", value: summary.doctor },
    { key: "sitting", value: summary.sitting },
    { key: "nextToken", value: summary.nextToken },
    { key: "kind", value: summary.kind },
  ] as const;

  return (
    <div className={styles.step}>
      <div className={styles.summary}>
        <h3 className={styles.summaryTitle}>{booking.summary}</h3>
        <dl className={styles.rows}>
          {rows.map((row) => (
            <div key={row.key} className={styles.row}>
              <dt>{booking.summaryRows[row.key]}</dt>
              <dd className={row.key === "nextToken" ? styles.highlight : undefined}>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={styles.fields}>
        <div className={styles.field}>
          <span className={styles.label}>{booking.kind}</span>
          <div className={styles.modes} role="group" aria-label={booking.kind}>
            {KINDS.map(({ id, isWalkIn: value, Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={isWalkIn === value}
                disabled={value && !canWalkIn}
                className={`${styles.mode} ${isWalkIn === value ? styles.modeActive : ""}`}
                onClick={() => onWalkInChange(value)}
              >
                <Icon className={styles.modeIcon} aria-hidden />
                {booking.kinds[id]}
              </button>
            ))}
          </div>
          {!canWalkIn && <p className={styles.hint}>{booking.walkInOnlyToday}</p>}
        </div>

        <label className={styles.field}>
          <span className={styles.label}>{booking.complaint}</span>
          <textarea
            className={styles.textarea}
            rows={3}
            maxLength={complaintMax}
            placeholder={booking.complaintPlaceholder}
            value={complaint}
            onChange={(e) => onComplaintChange(e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
