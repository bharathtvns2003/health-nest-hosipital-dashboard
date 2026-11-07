import type { ReactNode } from "react";
import { IconAlert, IconDoc, IconFlask, IconHistory, IconPill, IconShield, IconUser } from "@/components/icons";
import styles from "./SectionCard.module.scss";

const ICONS = {
  doc: IconDoc,
  pill: IconPill,
  flask: IconFlask,
  shield: IconShield,
  alert: IconAlert,
  history: IconHistory,
  user: IconUser,
};

type SectionCardProps = {
  title: string;
  icon?: keyof typeof ICONS;
  iconTone?: "primary" | "warn";
  /** Under the title, e.g. "Last recorded 03 Oct". */
  subtitle?: string | null;
  /** Shown on the right of the title row (badges, links). */
  aside?: ReactNode;
  children: ReactNode;
};

/** A titled white panel; the building block of the summary, record and consultation pages. */
export function SectionCard({ title, icon, iconTone = "primary", subtitle, aside, children }: SectionCardProps) {
  const Icon = icon ? ICONS[icon] : null;

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>
            {Icon && <Icon className={`${styles.icon} ${styles[iconTone]}`} aria-hidden />}
            {title}
          </h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
