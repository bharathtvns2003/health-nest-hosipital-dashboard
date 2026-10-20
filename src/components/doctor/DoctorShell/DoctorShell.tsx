import type { ReactNode } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/LogoMark/LogoMark";
import {
  IconBell,
  IconCalendar,
  IconChart,
  IconGrid,
  IconLogout,
  IconSearch,
  IconVideo,
} from "@/components/icons";
import {
  DOCTOR_SHELL_CONFIG,
  type DoctorNavId,
  type DoctorNavItem,
} from "@/config/doctor/shell.config";
import { initials } from "@/utils/string.utils";
import styles from "./DoctorShell.module.scss";

const NAV_ICONS: Record<DoctorNavItem["icon"], typeof IconGrid> = {
  grid: IconGrid,
  video: IconVideo,
  calendar: IconCalendar,
  chart: IconChart,
};

type DoctorShellProps = {
  title: string;
  active?: DoctorNavId;
  doctorName?: string;
  specialty?: string;
  children: ReactNode;
};

/** Sidebar + header layout for the doctor module. Sets the doctor theme. */
export function DoctorShell({
  title,
  active = "dashboard",
  doctorName = DOCTOR_SHELL_CONFIG.defaultProfile.name,
  specialty = DOCTOR_SHELL_CONFIG.defaultProfile.specialty,
  children,
}: DoctorShellProps) {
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
        <nav className={styles.nav}>
          {config.nav.map((item) => {
            const Icon = NAV_ICONS[item.icon];
            const badge = "badge" in item ? item.badge : undefined;
            const content = (
              <>
                <Icon className={styles.navIcon} />
                <span className={styles.navLabel}>{item.label}</span>
                {badge != null && badge > 0 && <span className={styles.navBadge}>{badge}</span>}
              </>
            );
            const className = `${styles.navItem} ${active === item.id ? styles.navItemActive : ""}`;
            return "href" in item ? (
              <Link key={item.id} href={item.href} className={className}>
                {content}
              </Link>
            ) : (
              <button key={item.id} type="button" className={className}>
                {content}
              </button>
            );
          })}
        </nav>

        <div className={styles.profile}>
          <span className={styles.profileAvatar}>{initials(doctorName)}</span>
          <div className={styles.profileText}>
            <div className={styles.profileName}>{doctorName}</div>
            <div className={styles.profileSpecialty}>{specialty}</div>
          </div>
          <Link href={config.signOutHref} className={styles.iconButtonDark} title={config.signOutLabel}>
            <IconLogout className={styles.logoutIcon} />
          </Link>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.header}>
          <h1 className={styles.title}>{title}</h1>
          <div className={styles.headerActions}>
            <div className={styles.search}>
              <IconSearch className={styles.searchIcon} />
              <span>{config.searchPlaceholder}</span>
            </div>
            <button type="button" className={styles.bell} aria-label={config.notificationsLabel}>
              <IconBell className={styles.navIcon} />
            </button>
          </div>
        </header>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
