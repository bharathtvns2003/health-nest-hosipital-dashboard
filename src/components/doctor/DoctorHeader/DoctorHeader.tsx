import type { ReactNode } from "react";
import { IconBell, IconSearch } from "@/components/icons";
import { DOCTOR_SHELL_CONFIG } from "@/config/doctor/shell.config";
import styles from "./DoctorHeader.module.scss";

type DoctorHeaderProps = {
  title: string;
  /** Extra page-specific content shown between the title and the actions. */
  children?: ReactNode;
};

/** Top bar of a doctor workspace page. Every page renders one first. */
export function DoctorHeader({ title, children }: DoctorHeaderProps) {
  const config = DOCTOR_SHELL_CONFIG;

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      {children}
      <div className={styles.actions}>
        <div className={styles.search}>
          <IconSearch className={styles.searchIcon} />
          <span>{config.searchPlaceholder}</span>
        </div>
        <button type="button" className={styles.bell} aria-label={config.notificationsLabel}>
          <IconBell className={styles.bellIcon} />
        </button>
      </div>
    </header>
  );
}
