"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconGrid, IconHistory, IconShield } from "@/components/icons";
import { ADMIN_SHELL_CONFIG, type AdminNavItem } from "@/config/admin/shell.config";
import { findByLongestPath } from "@/utils/path.utils";
import styles from "./AdminNav.module.scss";

const ICONS: Record<AdminNavItem["icon"], typeof IconGrid> = {
  grid: IconGrid,
  shield: IconShield,
  history: IconHistory,
};

const MATCHERS = ADMIN_SHELL_CONFIG.nav.map((item) => ({ id: item.id, paths: item.activeOn }));

/**
 * Sidebar links; the active item comes from the current URL. Reading the URL suspends on
 * dynamic routes (cacheComponents), so the links first render with nothing highlighted.
 */
export function AdminNav({ horizontal = false }: { horizontal?: boolean }) {
  return (
    <Suspense fallback={<NavLinks horizontal={horizontal} />}>
      <ActiveNavLinks horizontal={horizontal} />
    </Suspense>
  );
}

function ActiveNavLinks({ horizontal }: { horizontal: boolean }) {
  return <NavLinks horizontal={horizontal} active={findByLongestPath(usePathname(), MATCHERS)} />;
}

function NavLinks({ active, horizontal }: { active?: AdminNavItem["id"]; horizontal: boolean }) {
  return (
    <nav className={`${styles.nav} ${horizontal ? styles.horizontal : ""}`} aria-label={ADMIN_SHELL_CONFIG.navLabel}>
      {ADMIN_SHELL_CONFIG.nav.map((item) => {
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
