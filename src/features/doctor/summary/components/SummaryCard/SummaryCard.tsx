import type { ReactNode } from "react";
import { IconAlert, IconDoc, IconFlask, IconPill, IconShield } from "@/components/icons";
import styles from "./SummaryCard.module.scss";

const ICONS = { doc: IconDoc, pill: IconPill, flask: IconFlask, shield: IconShield, alert: IconAlert };

type SummaryCardProps = {
  title: string;
  icon?: keyof typeof ICONS;
  iconTone?: "primary" | "warn";
  /** Shown on the right of the title row (badges, links). */
  aside?: ReactNode;
  children: ReactNode;
};

export function SummaryCard({ title, icon, iconTone = "primary", aside, children }: SummaryCardProps) {
  const Icon = icon ? ICONS[icon] : null;

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          {Icon && <Icon className={`${styles.icon} ${styles[iconTone]}`} />}
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
