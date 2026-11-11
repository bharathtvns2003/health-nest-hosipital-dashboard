"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCalendar, IconClock, IconShield } from "@/components/icons";
import { FRONTDESK_SHELL_CONFIG, type FrontdeskNavItem } from "@/config/frontdesk/shell.config";
import { useStoredSession } from "@/hooks/session.hooks";
import { findByLongestPath } from "@/utils/path.utils";
import styles from "./FrontdeskNav.module.scss";

const ICONS: Record<FrontdeskNavItem["icon"], typeof IconCalendar> = {
  calendar: IconCalendar,
  clock: IconClock,
  shield: IconShield,
};

const MATCHERS = FRONTDESK_SHELL_CONFIG.nav.map((item) => ({ id: item.id, paths: item.activeOn }));

/**
 * Sidebar links; the active item comes from the current URL. Reading the URL
 * suspends on dynamic routes (cacheComponents), so the links first render
 * with nothing highlighted, then the active item fills in.
 */
export function FrontdeskNav({ horizontal = false }: { horizontal?: boolean }) {
  return (
    <Suspense fallback={<NavLinks horizontal={horizontal} />}>
      <ActiveNavLinks horizontal={horizontal} />
    </Suspense>
  );
}

function ActiveNavLinks({ horizontal }: { horizontal: boolean }) {
  return <NavLinks horizontal={horizontal} active={findByLongestPath(usePathname(), MATCHERS)} />;
}

function NavLinks({ active, horizontal }: { active?: FrontdeskNavItem["id"]; horizontal: boolean }) {
  const staffType = useStoredSession()?.staffType;
  // Items limited to some roles (the admin's trail) show only for those roles.
  const items = FRONTDESK_SHELL_CONFIG.nav.filter((item) => !("roles" in item) || item.roles.some((role) => role === staffType));
  return (
    <nav className={`${styles.nav} ${horizontal ? styles.horizontal : ""}`} aria-label={FRONTDESK_SHELL_CONFIG.navLabel}>
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const isActive = active === item.id;
        return (
          <Link
            key={item.id}
            href={item.href}
            className={`${styles.item} ${isActive ? styles.active : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon className={styles.icon} aria-hidden />
            <span className={styles.label}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
