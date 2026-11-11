"use client";

import Link from "next/link";
import { IconLogout } from "@/components/icons";
import { WORKSPACE_CONFIG } from "@/config/auth/workspace.config";
import { useSessionCard } from "./workspace.hooks";
import styles from "./SessionCard.module.scss";

/**
 * The facility and role this session works as, the workspace switch, and sign-out. Sits at the
 * bottom of a module's dark sidebar; `compact` is the phone top bar's version (links only).
 */
export function SessionCard({ compact = false }: { compact?: boolean }) {
  const card = useSessionCard();
  const { labels } = WORKSPACE_CONFIG;

  const signOut = (
    <button
      type="button"
      onClick={card.onSignOut}
      disabled={card.isSigningOut}
      className={styles.signOut}
      aria-label={labels.signOut}
      title={labels.signOut}
    >
      <IconLogout className={styles.icon} aria-hidden />
      {!compact && <span>{card.isSigningOut ? labels.signingOut : labels.signOut}</span>}
    </button>
  );

  if (compact) {
    return (
      <div className={styles.compact}>
        {card.canSwitch && (
          <Link href={card.switchHref} className={styles.switch}>
            {labels.switch}
          </Link>
        )}
        {signOut}
      </div>
    );
  }

  return (
    <div className={styles.card}>
      {card.facilityName && (
        <div className={styles.facility}>
          <div className={styles.label}>{labels.facility}</div>
          <div className={styles.name}>{card.facilityName}</div>
          {card.roleLabel && <div className={styles.role}>{card.roleLabel}</div>}
          {card.canSwitch && (
            <Link href={card.switchHref} className={styles.switch}>
              {labels.switch}
            </Link>
          )}
        </div>
      )}
      {signOut}
    </div>
  );
}
