import { SCHEDULE_CONFIG } from "@/config/doctor/schedule.config";
import type { DayTab } from "../../schedule.logic";
import styles from "./DayTabs.module.scss";

type DayTabsProps = {
  tabs: DayTab[];
  activeDay: number;
  onSelect: (day: number) => void;
};

export function DayTabs({ tabs, activeDay, onSelect }: DayTabsProps) {
  const { labels } = SCHEDULE_CONFIG;

  return (
    <div className={styles.tabs} role="tablist">
      {tabs.map((tab, i) => (
        <button
          key={tab.date}
          type="button"
          role="tab"
          aria-selected={i === activeDay}
          onClick={() => onSelect(i)}
          className={`${styles.tab} ${i === activeDay ? styles.active : ""}`}
        >
          <div className={styles.weekday}>{tab.weekday}</div>
          <div className={styles.date}>{tab.label}</div>
          <div className={`${styles.state} ${tab.working ? styles.working : ""}`}>
            {tab.working ? labels.working : labels.off}
          </div>
        </button>
      ))}
    </div>
  );
}
