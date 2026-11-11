import type { ReactNode } from "react";
import { LogoMark } from "@/components/LogoMark/LogoMark";
import { DOCTOR_SHELL_CONFIG } from "@/config/doctor/shell.config";
import { ProfileCard } from "@/features/doctor/profile";
import { DoctorNav } from "../DoctorNav/DoctorNav";
import { SessionGuard } from "@/components/SessionGuard/SessionGuard";
import styles from "./DoctorLayout.module.scss";

/**
 * Sidebar + scrolling main area for every doctor workspace page. Rendered once
 * by app/doctor/(workspace)/layout.tsx; sets the doctor theme. Pages render
 * their own DoctorHeader at the top of `children`.
 */
export function DoctorLayout({ children }: { children: ReactNode }) {
  const config = DOCTOR_SHELL_CONFIG;

  return (
    <div className={styles.shell} data-module="doctor">
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <LogoMark size={config.logoSize} />
          <div>
            <div className={styles.brandName}>{config.brandName}</div>
            <div className={styles.brandRole}>{config.roleLabel}</div>
          </div>
        </div>

        <div className={styles.section}>{config.navSection}</div>
        <DoctorNav />
        <ProfileCard />
      </aside>

      <main className={styles.main}>
        <SessionGuard allow={DOCTOR_SHELL_CONFIG.staffTypes}>{children}</SessionGuard>
      </main>
    </div>
  );
}
