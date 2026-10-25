"use client";

import Link from "next/link";
import { IconLogout } from "@/components/icons";
import { PROFILE_CONFIG } from "@/config/doctor/profile.config";
import { DOCTOR_SHELL_CONFIG } from "@/config/doctor/shell.config";
import { initials } from "@/utils/string.utils";
import { useDoctorProfile } from "./profile.logic";
import styles from "./ProfileCard.module.scss";

/** The signed-in doctor and the sign-out button, at the bottom of the sidebar. */
export function ProfileCard() {
  const { profile } = useDoctorProfile();
  const { labels } = PROFILE_CONFIG;

  return (
    <div className={styles.profile}>
      <span className={styles.avatar}>{profile ? initials(profile.name) : ""}</span>
      <div className={styles.text}>
        <div className={styles.name}>{profile?.name ?? labels.loading}</div>
        <div className={styles.specialty}>{profile?.specialty}</div>
      </div>
      <Link href={DOCTOR_SHELL_CONFIG.signOutHref} className={styles.signOut} title={labels.signOut}>
        <IconLogout className={styles.signOutIcon} />
      </Link>
    </div>
  );
}
