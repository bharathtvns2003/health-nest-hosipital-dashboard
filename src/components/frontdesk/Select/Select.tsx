import type { SelectHTMLAttributes } from "react";
import { IconChevron } from "@/components/icons";
import styles from "./Select.module.scss";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  /** "chip": toolbar filter; "field": full-width form input; "compact": full-width, side-panel size. */
  variant?: "chip" | "field" | "compact";
};

/**
 * A native <select> with its own chevron, so the arrow keeps the same inset from the edge
 * as the text does (the browser's arrow sits flush against the border).
 */
export function Select({ variant = "field", className = "", children, ...props }: SelectProps) {
  return (
    <span className={`${styles.wrap} ${styles[variant]} ${className}`}>
      <select {...props} className={styles.select}>
        {children}
      </select>
      <IconChevron className={styles.arrow} aria-hidden />
    </span>
  );
}
