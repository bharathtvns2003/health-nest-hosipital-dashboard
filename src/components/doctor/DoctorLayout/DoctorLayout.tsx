import type { ReactNode } from "react";
import Link from "next/link";
import { IconLogout } from "@/components/icons";
import { LogoMark } from "@/components/LogoMark/LogoMark";
import { DOCTOR_SHELL_CONFIG } from "@/config/doctor/shell.config";
import { initials } from "@/utils/string.utils";
import { DoctorNav } from "../DoctorNav/DoctorNav";
import styles from "./DoctorLayout.module.scss";

type DoctorLayoutProps = {
  doctorName?: string;
  specialty?: string;
  children: ReactNode;
};

/**
 * Sidebar + scrolling main area for every doctor workspace page. Rendered once
 * by app/doctor/(workspace)/layout.tsx; sets the doctor theme. Pages render
 * their own DoctorHeader at the top of `children`.
 */
export function DoctorLayout({
  doctorName = DOCTOR_SHELL_CONFIG.defaultProfile.name,
  specialty = DOCTOR_SHELL_CONFIG.defaultProfile.specialty,
  children,
}: DoctorLayoutProps) {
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

        <div className={styles.profile}>
          <span className={styles.profileAvatar}>{initials(doctorName)}</span>
          <div className={styles.profileText}>
            <div className={styles.profileName}>{doctorName}</div>
            <div className={styles.profileSpecialty}>{specialty}</div>
          </div>
          <Link href={config.signOutHref} className={styles.signOut} title={config.signOutLabel}>
            <IconLogout className={styles.signOutIcon} />
          </Link>
        </div>
      </aside>

      <main className={styles.main}>{children}</main>
    </div>
  );
}
