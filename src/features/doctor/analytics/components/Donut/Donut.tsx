import type { CSSProperties } from "react";
import type { DonutView } from "../../analytics.types";
import styles from "./Donut.module.scss";

/** A ring filled to `percent`, with the value in the middle. */
export function Donut({ donut }: { donut: DonutView }) {
  return (
    <figure className={styles.figure}>
      <div
        className={`${styles.ring} ${styles[donut.tone]}`}
        role="img"
        aria-label={donut.ariaLabel}
        // Allowed exception: one CSS variable for a runtime value.
        style={{ "--percent": donut.percent } as CSSProperties}
      >
        <span className={styles.hole}>{donut.percentLabel}</span>
      </div>
      <figcaption>
        <div className={styles.label}>{donut.label}</div>
        <div className={styles.rest}>{donut.rest}</div>
      </figcaption>
    </figure>
  );
}
