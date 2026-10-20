"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCalendar, IconChart, IconGrid, IconVideo } from "@/components/icons";
import { DOCTOR_SHELL_CONFIG, type DoctorNavItem } from "@/config/doctor/shell.config";
import { findByLongestPath } from "@/utils/path.utils";
import styles from "./DoctorNav.module.scss";

const ICONS: Record<DoctorNavItem["icon"], typeof IconGrid> = {
  grid: IconGrid,
  video: IconVideo,
  calendar: IconCalendar,
  chart: IconChart,
};

const MATCHERS = DOCTOR_SHELL_CONFIG.nav.map((item) => ({ id: item.id, paths: item.activeOn }));

/** Sidebar links; the active item comes from the current URL. */
export function DoctorNav() {
  const active = findByLongestPath(usePathname(), MATCHERS);

  return (
    <nav className={styles.nav}>
      {DOCTOR_SHELL_CONFIG.nav.map((item) => {
        const Icon = ICONS[item.icon];
        const badge = "badge" in item ? item.badge : undefined;
        const isActive = active === item.id;
        const className = `${styles.item} ${isActive ? styles.active : ""}`;
        const content = (
          <>
            <Icon className={styles.icon} />
            <span className={styles.label}>{item.label}</span>
            {badge != null && badge > 0 && <span className={styles.badge}>{badge}</span>}
          </>
        );
        return "href" in item ? (
          <Link
            key={item.id}
            href={item.href}
            className={className}
            aria-current={isActive ? "page" : undefined}
          >
            {content}
          </Link>
        ) : (
          <button key={item.id} type="button" className={className}>
            {content}
          </button>
        );
      })}
    </nav>
  );
}
