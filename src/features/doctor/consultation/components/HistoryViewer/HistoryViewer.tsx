import Image from "next/image";
import { IconBack, IconChevron } from "@/components/icons";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import styles from "./HistoryViewer.module.scss";

export type HistoryViewerProps = {
  title: string;
  /** Object URL of the watermarked JPEG; null while loading or on error. */
  url: string | null;
  isLoading: boolean;
  error: string | null;
  canPrevious: boolean;
  canNext: boolean;
  onBack: () => void;
  onPage: (step: 1 | -1) => void;
};

/**
 * One watermarked page or report. The server stamps the viewing doctor's name and
 * the time on it; right-click, dragging and printing are suppressed here as well.
 */
export function HistoryViewer({ title, url, isLoading, error, canPrevious, canNext, onBack, onPage }: HistoryViewerProps) {
  const { history: labels } = CONSULTATION_CONFIG;
  return (
    <div>
      <div className={styles.bar}>
        <button type="button" onClick={onBack} className={styles.back}>
          <IconBack className={styles.icon} aria-hidden /> {labels.backToList}
        </button>
        <span className={styles.title}>{title}</span>
        {(canPrevious || canNext) && (
          <span className={styles.pager}>
            <button type="button" disabled={!canPrevious} onClick={() => onPage(-1)} className={styles.page} aria-label={labels.previousPage}>
              <IconBack className={styles.icon} />
            </button>
            <button type="button" disabled={!canNext} onClick={() => onPage(1)} className={styles.page} aria-label={labels.nextPage}>
              <IconChevron className={styles.icon} />
            </button>
          </span>
        )}
      </div>
      <div className={styles.stage} onContextMenu={(event) => event.preventDefault()}>
        {url ? (
          <span className={styles.frame}>
            {/* A blob URL from our own API: nothing for the optimiser to fetch. */}
            <Image src={url} alt={labels.imageAlt} fill unoptimized draggable={false} className={styles.image} />
          </span>
        ) : error ? (
          <p className={styles.message}>{error}</p>
        ) : isLoading ? (
          <span className={styles.loading} aria-hidden />
        ) : null}
      </div>
      <p className={styles.note}>{labels.watermarkNote}</p>
    </div>
  );
}
