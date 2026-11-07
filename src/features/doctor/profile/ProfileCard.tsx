"use client";

import Link from "next/link";
import { IconLogout } from "@/components/icons";
import { PRESENCE_STATUSES, PROFILE_CONFIG } from "@/config/doctor/profile.config";
import { initials } from "@/utils/string.utils";
import { useProfileCard } from "./profile.hooks";
import type { PresenceStatus } from "./profile.types";
import styles from "./ProfileCard.module.scss";

/** The signed-in doctor, their facility and presence, and sign-out; at the bottom of the sidebar. */
export function ProfileCard() {
  const card = useProfileCard();
  const { labels, presence } = PROFILE_CONFIG;
  const current = card.profile?.currentStatus;

  return (
    <div className={styles.card}>
      {card.facilityName && (
        <div className={styles.facility}>
          <div className={styles.facilityLabel}>{labels.facility}</div>
          <div className={styles.facilityName}>{card.facilityName}</div>
          {card.canSwitchFacility && (
            <Link href={card.switchFacilityHref} className={styles.switch}>
              {labels.switchFacility}
            </Link>
          )}
        </div>
      )}

      <label className={styles.presence}>
        <span className={`${styles.dot} ${current ? styles[presence[current].tone] : styles.muted}`} aria-hidden />
        <span className={styles.srOnly}>{labels.presence}</span>
        <select
          className={styles.presenceSelect}
          value={current ?? ""}
          disabled={!card.profile}
          onChange={(e) => card.onPresenceChange(e.target.value as PresenceStatus)}
        >
          {!current && <option value="">{labels.loading}</option>}
          {PRESENCE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {presence[status].label}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.profile}>
        <span className={styles.avatar} aria-hidden>
          {card.profile ? initials(card.profile.fullName) : ""}
        </span>
        <div className={styles.text}>
          <div className={styles.name}>{card.profile?.fullName ?? labels.loading}</div>
          <div className={styles.specialty}>{card.profile?.specialty ?? labels.fallbackSpecialty}</div>
        </div>
        <button
          type="button"
          onClick={card.onSignOut}
          disabled={card.isSigningOut}
          className={styles.signOut}
          aria-label={labels.signOut}
          title={labels.signOut}
        >
          <IconLogout className={styles.signOutIcon} />
        </button>
      </div>
    </div>
  );
}
