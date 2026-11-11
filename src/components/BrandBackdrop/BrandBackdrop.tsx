import type { ReactNode } from "react";
import styles from "./BrandBackdrop.module.scss";

type BrandBackdropProps = {
  /** Layout of the area (size, padding, flex); the backdrop only paints. */
  className?: string;
  children: ReactNode;
};

/** Slowly shifting brand gradient with drifting glow orbs, behind `children`. */
export function BrandBackdrop({ className = "", children }: BrandBackdropProps) {
  return (
    <div className={`${styles.backdrop} ${className}`}>
      <span className={`${styles.orb} ${styles.orbTop}`} aria-hidden />
      <span className={`${styles.orb} ${styles.orbBottom}`} aria-hidden />
      {children}
    </div>
  );
}
