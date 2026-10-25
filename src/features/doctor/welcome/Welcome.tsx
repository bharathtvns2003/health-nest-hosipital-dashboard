"use client";

import { BrandBackdrop } from "@/components/doctor/BrandBackdrop/BrandBackdrop";
import { DOCTOR_BRAND } from "@/config/doctor/common.config";
import { WELCOME_CONFIG } from "@/config/doctor/welcome.config";
import { useWelcome } from "./welcome.logic";
import styles from "./Welcome.module.scss";

/** Splash between sign-in and the dashboard. */
export function Welcome() {
  const { name, subtitle } = useWelcome();

  return (
    <BrandBackdrop className={styles.page}>
      <div className={styles.content}>
        <div className={styles.mark}>
          <span className={`${styles.ring} ${styles.ring1}`} aria-hidden />
          <span className={`${styles.ring} ${styles.ring2}`} aria-hidden />
          <span className={`${styles.ring} ${styles.ring3}`} aria-hidden />
          <span className={styles.glow} aria-hidden />
          <span className={styles.tile}>
            <svg className={styles.pulse} viewBox="0 0 24 24" fill="none" aria-hidden>
              <defs>
                <linearGradient id="welcome-pulse" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" className={styles.stopStart} />
                  <stop offset="1" className={styles.stopEnd} />
                </linearGradient>
              </defs>
              <path
                className={styles.path}
                d="M21 12h-4l-2.5 6-4-13L8 12H3"
                pathLength={1}
                stroke="url(#welcome-pulse)"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>

        <h1 className={styles.title}>
          {WELCOME_CONFIG.labels.greeting} <span className={styles.name}>{name}</span>
        </h1>
        <p className={styles.subtitle}>{subtitle}</p>

        <div className={styles.progress} role="progressbar" aria-label={subtitle}>
          <div className={styles.progressFill} />
        </div>
      </div>

      <p className={styles.footer}>{DOCTOR_BRAND.company}</p>
    </BrandBackdrop>
  );
}
