import type { CSSProperties } from "react";
import styles from "./LogoMark.module.scss";

/** The CareContext mark: a gradient tile with a clinical pulse glyph. `size` is in px. */
export function LogoMark({ size }: { size: number }) {
  return (
    <span
      className={styles.mark}
      // Allowed exception: one CSS variable for a runtime value.
      style={{ "--logo-size": `${size}px` } as CSSProperties}
    >
      <svg
        className={styles.glyph}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12h-4l-2.5 6-4-13L8 12H3" />
      </svg>
    </span>
  );
}
