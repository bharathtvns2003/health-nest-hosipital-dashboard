"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCalendar, IconChart, IconGrid, IconUser, IconUsers, IconVideo } from "@/components/icons";
import { DOCTOR_SHELL_CONFIG, type DoctorNavItem } from "@/config/doctor/shell.config";
import { findByLongestPath } from "@/utils/path.utils";
import styles from "./DoctorNav.module.scss";

const ICONS: Record<DoctorNavItem["icon"], typeof IconGrid> = {
  grid: IconGrid,
  users: IconUsers,
  calendar: IconCalendar,
  chart: IconChart,
  video: IconVideo,
  user: IconUser,
};

const MATCHERS = DOCTOR_SHELL_CONFIG.nav.map((item) => ({ id: item.id, paths: item.activeOn }));

/**
 * Sidebar links; the active item comes from the current URL. Reading the URL
 * suspends on dynamic routes (cacheComponents), so the links first render
 * with nothing highlighted, then the active item fills in.
 */
export function DoctorNav() {
  return (
    <Suspense fallback={<NavLinks />}>
      <ActiveNavLinks />
    </Suspense>
  );
}

function ActiveNavLinks() {
  return <NavLinks active={findByLongestPath(usePathname(), MATCHERS)} />;
}

function NavLinks({ active }: { active?: DoctorNavItem["id"] }) {
  return (
    <nav className={styles.nav}>
      {DOCTOR_SHELL_CONFIG.nav.map((item) => {
        const Icon = ICONS[item.icon];
        const isActive = active === item.id;
        const className = `${styles.item} ${isActive ? styles.active : ""}`;
        const content = (
          <>
            <Icon className={styles.icon} />
            <span className={styles.label}>{item.label}</span>
          </>
        );
        return (
          <Link
            key={item.id}
            href={item.href}
            className={className}
            aria-current={isActive ? "page" : undefined}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
