"use client";

import Link from "next/link";
import { IconLogout } from "@/components/icons";
import { ADMIN_SHELL_CONFIG } from "@/config/admin/shell.config";
import { useAdminSession } from "./access.hooks";
import styles from "./AdminSession.module.scss";

/**
 * Who is signed in, the workspace switch and sign-out, at the bottom of the console's sidebar.
 * `compact` is the phone top bar's version (links only).
 */
export function AdminSession({ compact = false }: { compact?: boolean }) {
  const { name, isSigningOut, onSignOut } = useAdminSession();
  const labels = ADMIN_SHELL_CONFIG.session;

  const switchLink = (
    <Link href={labels.switchHref} className={styles.switch}>
      {labels.switchWorkspace}
    </Link>
  );
  const signOut = (
    <button
      type="button"
      onClick={onSignOut}
      disabled={isSigningOut}
      className={styles.signOut}
      aria-label={labels.signOut}
      title={labels.signOut}
    >
      <IconLogout className={styles.icon} aria-hidden />
      {!compact && <span>{isSigningOut ? labels.signingOut : labels.signOut}</span>}
    </button>
  );

  if (compact) {
    return (
      <div className={styles.compact}>
        {switchLink}
        {signOut}
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <div className={styles.account}>
        {name && (
          <>
            <div className={styles.label}>{labels.signedInAs}</div>
            <div className={styles.name}>{name}</div>
          </>
        )}
        {switchLink}
      </div>
      {signOut}
    </div>
  );
}
