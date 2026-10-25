import type { CSSProperties } from "react";
import Link from "next/link";
import { BrandBackdrop } from "@/components/doctor/BrandBackdrop/BrandBackdrop";
import { BrandLogo } from "@/components/doctor/BrandLogo/BrandLogo";
import { IconChevron } from "@/components/icons";
import { DOCTOR_BRAND, DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { LANDING_CONFIG } from "@/config/doctor/landing.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { fillTemplate } from "@/utils/string.utils";
import styles from "./Landing.module.scss";

/** Public entry page of the doctor app. */
export function Landing() {
  const config = LANDING_CONFIG;

  return (
    <BrandBackdrop className={styles.page}>
      <span className={styles.orb} aria-hidden />
      <span className={styles.grid} aria-hidden />
      <div className={styles.ecg} aria-hidden>
        <div className={styles.ecgTrack}>
          {Array.from({ length: config.ecgTiles }, (_, i) => (
            <EcgTile key={i} />
          ))}
        </div>
      </div>

      <header className={styles.header}>
        <BrandLogo tone="light" />
        <Link href={DOCTOR_ROUTES.signIn} className={styles.headerLink}>
          {config.signIn}
        </Link>
      </header>

      <main className={styles.hero}>
        <span className={styles.badges}>
          {config.badges.map((badge, i) => (
            <span key={badge} className={styles.badge}>
              {i > 0 && <span className={styles.dot} aria-hidden />}
              {badge}
            </span>
          ))}
        </span>

        <h1 className={styles.title}>
          {DOCTOR_BRAND.taglineLead}
          <br />
          <span className={styles.accent}>{DOCTOR_BRAND.taglineAccent}</span>
        </h1>

        <p className={styles.copy}>
          {config.copy.split(" ").map((word, i) => (
            <span
              key={i}
              className={styles.word}
              // Allowed exception: one CSS variable for a runtime value.
              style={{ "--i": i } as CSSProperties}
            >
              {word}{" "}
            </span>
          ))}
        </p>

        <Link href={DOCTOR_ROUTES.signIn} className={styles.cta}>
          {config.signIn} <IconChevron className={styles.ctaIcon} />
        </Link>
      </main>

      <footer className={styles.footer}>
        {[fillTemplate(DOCTOR_BRAND.copyright, { company: DOCTOR_BRAND.company }), config.rights].join(
          DOCTOR_COMMON_CONFIG.separator,
        )}
      </footer>
    </BrandBackdrop>
  );
}

/** Two heartbeats, $ecg-tile-width wide; repeated and scrolled for a seamless loop. */
function EcgTile() {
  return (
    <svg className={styles.ecgTile} viewBox="0 0 600 140" fill="none">
      <path
        d="M0 70 H110 l14 0 l10 -40 l12 78 l11 -56 l9 18 H300 l14 0 l10 -40 l12 78 l11 -56 l9 18 H600"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
