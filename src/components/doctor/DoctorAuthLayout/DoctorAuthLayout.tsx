import type { ReactNode } from "react";
import styles from "./DoctorAuthLayout.module.scss";

/** Frame for doctor pages without the sidebar (landing, sign-in, welcome); sets the doctor theme. */
export function DoctorAuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.root} data-module="doctor">
      {children}
    </div>
  );
}
