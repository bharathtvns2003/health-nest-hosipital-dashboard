import type { ReactNode } from "react";
import { LogoMark } from "@/components/LogoMark/LogoMark";
import { SessionGuard } from "@/components/SessionGuard/SessionGuard";
import { FRONTDESK_SHELL_CONFIG } from "@/config/frontdesk/shell.config";
import { SessionCard } from "@/features/auth/workspace";
import { FrontdeskNav } from "../FrontdeskNav/FrontdeskNav";
import styles from "./FrontdeskLayout.module.scss";

/**
 * Sidebar + scrolling main area for every front desk workspace page. Rendered once
 * by app/frontdesk/(workspace)/layout.tsx; sets the front desk theme. Pages render
 * their own FrontdeskHeader at the top of `children`. Like DoctorLayout with ProfileCard, it
 * renders the auth feature's SessionCard (the one feature UI a shared layout may show).
 */
export function FrontdeskLayout({ children }: { children: ReactNode }) {
  const config = FRONTDESK_SHELL_CONFIG;

  return (
    <div className={styles.shell} data-module="frontdesk">
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <LogoMark size={config.logoSize} />
          <div>
            <div className={styles.brandName}>{config.brandName}</div>
            <div className={styles.brandRole}>{config.roleLabel}</div>
          </div>
        </div>

        <div className={styles.section}>{config.navSection}</div>
        <FrontdeskNav />
        <SessionCard />
      </aside>

      <div className={styles.column}>
        {/* Phones and small tablets have no sidebar: brand and links sit in a top bar. */}
        <div className={styles.topbar}>
          <div className={styles.topbarBrand}>
            <LogoMark size={config.logoSize} />
            <div>
              <div className={styles.brandName}>{config.brandName}</div>
              <div className={styles.brandRole}>{config.roleLabel}</div>
            </div>
          </div>
          <FrontdeskNav horizontal />
          <SessionCard compact />
        </div>
        <main className={styles.main}>
          <SessionGuard allow={config.staffTypes}>{children}</SessionGuard>
        </main>
      </div>
    </div>
  );
}
