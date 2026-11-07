import { Callout } from "@/components/doctor/Callout/Callout";
import { IconAlert } from "@/components/icons";
import { SUMMARY_CONFIG } from "@/config/doctor/summary.config";
import type { MitraView } from "../../summary.types";
import styles from "./MitraCallout.module.scss";

/** The AI pre-consultation summary, or why it isn't there yet. */
export function MitraCallout({ mitra }: { mitra: MitraView }) {
  const { labels } = SUMMARY_CONFIG;

  if (mitra.state === "ready") {
    return (
      <Callout tone="info">
        <p className={styles.body}>
          <strong>{labels.aiSummary}</strong> {mitra.body}
        </p>
        {mitra.review.length > 0 && (
          <div className={styles.review}>
            <div className={styles.reviewTitle}>
              <IconAlert className={styles.reviewIcon} aria-hidden /> {labels.needsReview}
            </div>
            <ul className={styles.reviewList}>
              {mitra.review.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <p className={styles.reviewHint}>{labels.needsReviewHint}</p>
          </div>
        )}
        {mitra.outdated && (
          <p className={styles.outdated} role="status">
            <IconAlert className={styles.reviewIcon} aria-hidden /> {mitra.outdated}
          </p>
        )}
        <p className={styles.meta}>{mitra.meta}</p>
      </Callout>
    );
  }

  if (mitra.state === "loading") return null;

  const message =
    mitra.state === "preparing" ? labels.mitraPreparing : mitra.state === "closed" ? labels.mitraClosed : labels.mitraUnavailable;
  return <Callout tone="neutral">{message}</Callout>;
}
