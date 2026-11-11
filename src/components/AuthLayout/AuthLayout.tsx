import type { ReactNode } from "react";
import styles from "./AuthLayout.module.scss";

/**
 * Frame for pages without a sidebar (landing, sign-in, the workspace chooser, welcome). The
 * brand pages use the doctor palette, which is CareContext's own.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.root} data-module="doctor">
      {children}
    </div>
  );
}
