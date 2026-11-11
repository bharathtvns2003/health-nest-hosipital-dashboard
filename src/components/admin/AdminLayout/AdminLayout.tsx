import type { ReactNode } from "react";
import { LogoMark } from "@/components/LogoMark/LogoMark";
import { ADMIN_SHELL_CONFIG } from "@/config/admin/shell.config";
import { AdminGuard, AdminSession } from "@/features/admin/access";
import { AdminNav } from "../AdminNav/AdminNav";
import styles from "./AdminLayout.module.scss";

/**
 * Sidebar + scrolling main area for every console page. Rendered once by
 * app/admin/(workspace)/layout.tsx; sets the admin theme. Pages render their own AdminHeader
 * at the top of `children`. Like FrontdeskLayout with SessionCard, it renders the access
 * feature's guard and session footer (the console's own sign-in check).
 */
export function AdminLayout({ children }: { children: ReactNode }) {
  const config = ADMIN_SHELL_CONFIG;

  return (
    <div className={styles.shell} data-module="admin">
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <LogoMark size={config.logoSize} />
          <div>
            <div className={styles.brandName}>{config.brandName}</div>
            <div className={styles.brandRole}>{config.roleLabel}</div>
          </div>
        </div>

        <div className={styles.section}>{config.navSection}</div>
        <AdminNav />
        <AdminSession />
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
          <AdminNav horizontal />
          <AdminSession compact />
        </div>
        <main className={styles.main}>
          <AdminGuard>{children}</AdminGuard>
        </main>
      </div>
    </div>
  );
}
