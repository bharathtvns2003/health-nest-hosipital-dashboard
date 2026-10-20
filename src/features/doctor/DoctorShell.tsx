import type { ReactNode } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/LogoMark";
import {
  IconBell,
  IconCalendar,
  IconChart,
  IconGrid,
  IconLogout,
  IconSearch,
  IconVideo,
} from "@/components/icons";
import styles from "./DoctorShell.module.scss";

type NavId = "dashboard" | "online" | "schedule" | "analytics";

const NAV: { id: NavId; label: string; Icon: typeof IconGrid; href?: string; badge?: number }[] = [
  { id: "dashboard", label: "Dashboard", Icon: IconGrid, href: "/doctor" },
  { id: "online", label: "Online consults", Icon: IconVideo, badge: 2 },
  { id: "schedule", label: "Schedule", Icon: IconCalendar },
  { id: "analytics", label: "Analytics", Icon: IconChart },
];

type DoctorShellProps = {
  title: string;
  active?: NavId;
  doctorName?: string;
  specialty?: string;
  children: ReactNode;
};

/** "Dr. Riya Nair" -> "RN" */
function initials(name: string) {
  const parts = name.replace(/^dr\.?\s+/i, "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Dr";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Sidebar + header layout for the doctor module. Sets the doctor theme. */
export function DoctorShell({
  title,
  active = "dashboard",
  doctorName = "Dr. R. Nair",
  specialty = "Cardiology",
  children,
}: DoctorShellProps) {
  return (
    <div className={styles.shell} data-module="doctor">
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <LogoMark size={38} />
          <div>
            <div className={styles.brandName}>CareContext</div>
            <div className={styles.brandRole}>Doctor</div>
          </div>
        </div>

        <div className={styles.section}>Clinical</div>
        <nav className={styles.nav}>
          {NAV.map(({ id, label, Icon, href, badge }) => {
            const content = (
              <>
                <Icon className={styles.navIcon} />
                <span className={styles.navLabel}>{label}</span>
                {badge != null && badge > 0 && <span className={styles.navBadge}>{badge}</span>}
              </>
            );
            const className = `${styles.navItem} ${active === id ? styles.navItemActive : ""}`;
            return href ? (
              <Link key={id} href={href} className={className}>
                {content}
              </Link>
            ) : (
              <button key={id} type="button" className={className}>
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
          <Link href="/" className={styles.iconButtonDark} title="Sign out">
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
              <span>Search patients, ABHA ID…</span>
            </div>
            <button type="button" className={styles.bell} aria-label="Notifications">
              <IconBell className={styles.navIcon} />
            </button>
          </div>
        </header>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
