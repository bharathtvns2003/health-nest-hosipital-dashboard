import { IconCalendar, IconCheck, IconClock, IconRupee, IconXCircle } from "@/components/icons";
import type { StatCardView, StatIcon } from "../../appointments.types";
import styles from "./StatCards.module.scss";

const ICONS: Record<StatIcon, typeof IconCalendar> = {
  calendar: IconCalendar,
  check: IconCheck,
  clock: IconClock,
  cancel: IconXCircle,
  rupee: IconRupee,
};

/** Today's headline counts (GET …/desk/summary), each with its breakdown. */
export function StatCards({ cards }: { cards: StatCardView[] }) {
  return (
    <div className={styles.row}>
      {cards.map((card) => {
        const Icon = ICONS[card.icon];
        return (
          <div key={card.id} className={styles.card}>
            <div>
              <div className={styles.label}>{card.label}</div>
              <div className={styles.value}>{card.value}</div>
              {card.note && <div className={styles.trend}>{card.note}</div>}
            </div>
            <span className={`${styles.icon} ${styles[`icon-${card.tone}`]}`}>
              <Icon className={styles.iconSvg} aria-hidden />
            </span>
          </div>
        );
      })}
    </div>
  );
}
