import type { ReactNode } from "react";
import styles from "./Field.module.scss";

type FieldProps = {
  label: string;
  /** A short note or a validation message under the input. */
  hint?: string | null;
  isInvalid?: boolean;
  /** Spans both columns of a two-column form. */
  wide?: boolean;
  children: ReactNode;
};

/** A labelled form control of the console's forms; the input itself is the child. */
export function Field({ label, hint, isInvalid = false, wide = false, children }: FieldProps) {
  return (
    <label className={`${styles.field} ${wide ? styles.wide : ""}`}>
      <span className={styles.label}>{label}</span>
      {children}
      {hint && <span className={`${styles.hint} ${isInvalid ? styles.invalid : ""}`}>{hint}</span>}
    </label>
  );
}
