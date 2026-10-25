import { Pill } from "@/components/doctor/Pill/Pill";
import { IconAlert, IconFlask, IconPill } from "@/components/icons";
import type { InfoListItem } from "../../summary.logic";
import styles from "./InfoList.module.scss";

const ICONS = { pill: IconPill, flask: IconFlask, alert: IconAlert };

type InfoListProps = {
  items: InfoListItem[];
  icon: keyof typeof ICONS;
  tone?: "primary" | "warn";
};

/** Rows of icon tile + name + detail (+ optional status pill). */
export function InfoList({ items, icon, tone = "primary" }: InfoListProps) {
  const Icon = ICONS[icon];

  return (
    <div>
      {items.map((item) => (
        <div key={item.key} className={styles.row}>
          <span className={`${styles.tile} ${styles[tone]}`}>
            <Icon className={styles.icon} />
          </span>
          <div className={styles.text}>
            <div className={styles.name}>{item.name}</div>
            <div className={styles.detail}>{item.detail}</div>
          </div>
          {item.tag && <Pill tone={item.tag.tone}>{item.tag.label}</Pill>}
        </div>
      ))}
    </div>
  );
}
