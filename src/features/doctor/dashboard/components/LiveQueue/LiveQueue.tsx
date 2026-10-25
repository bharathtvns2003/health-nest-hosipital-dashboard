import Link from "next/link";
import { IconSpark } from "@/components/icons";
import { DASHBOARD_CONFIG, QUEUE_FILTERS } from "@/config/doctor/dashboard.config";
import type { QueueFilter, QueueRow } from "../../dashboard.logic";
import { Avatar } from "@/components/doctor/Avatar/Avatar";
import { Pill } from "@/components/doctor/Pill/Pill";
import styles from "./LiveQueue.module.scss";

type LiveQueueProps = {
  rows: QueueRow[];
  filter: QueueFilter;
  onFilterChange: (filter: QueueFilter) => void;
};

export function LiveQueue({ rows, filter, onFilterChange }: LiveQueueProps) {
  const { labels, queueColumns, filterLabels, types, contexts, statuses } = DASHBOARD_CONFIG;

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title}>{labels.liveQueue}</h2>
        <div className={styles.segmented} role="tablist">
          {QUEUE_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => onFilterChange(f)}
              className={`${styles.segment} ${filter === f ? styles.segmentActive : ""}`}
            >
              {filterLabels[f]}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{queueColumns.patient}</th>
              <th>{queueColumns.type}</th>
              <th>{queueColumns.time}</th>
              <th>{queueColumns.context}</th>
              <th>{queueColumns.status}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const context = contexts[row.context];
              return (
                <tr key={row.id}>
                  <td>
                    <div className={styles.patient}>
                      <Avatar name={row.name} seed={row.id} />
                      <div>
                        <div className={styles.patientName}>
                          {row.name}
                          {labels.separator}
                          {row.age}
                        </div>
                        <div className={styles.patientMeta}>
                          {labels.abhaPrefix} {row.abhaLast4}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Pill tone={types[row.type].tone}>{types[row.type].label}</Pill>
                  </td>
                  <td className={styles.time}>{row.time}</td>
                  <td>
                    <Pill tone={context.tone}>
                      {context.spark && <IconSpark className={styles.pillIcon} />} {context.label}
                    </Pill>
                  </td>
                  <td>
                    <Pill tone={statuses[row.status].tone}>{statuses[row.status].label}</Pill>
                  </td>
                  <td className={styles.actionCell}>
                    <Link
                      href={row.actionHref}
                      className={row.action === "start" ? styles.buttonPrimary : styles.buttonOutline}
                    >
                      {row.actionLabel}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className={styles.empty}>{labels.emptyQueue}</p>}
      </div>
    </section>
  );
}
