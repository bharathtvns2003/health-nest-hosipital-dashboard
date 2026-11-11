import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { DESK_DOCTORS_CONFIG } from "@/config/frontdesk/doctors.config";
import styles from "./DoctorsNotice.module.scss";

type DoctorsNoticeProps = { isLoading: boolean; error: string | null; onRetry: () => void };

/** Says why there are no doctors to pick: still loading, or the list failed (with a retry). */
export function DoctorsNotice({ isLoading, error, onRetry }: DoctorsNoticeProps) {
  if (error) {
    return (
      <div className={styles.notice}>
        <ErrorMessage message={error} />
        <button type="button" className={styles.retry} onClick={onRetry}>
          {DESK_DOCTORS_CONFIG.retry}
        </button>
      </div>
    );
  }
  if (isLoading) return <p className={styles.loading}>{DESK_DOCTORS_CONFIG.loading}</p>;
  return null;
}
