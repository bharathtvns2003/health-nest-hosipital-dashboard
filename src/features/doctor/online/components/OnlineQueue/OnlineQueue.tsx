import { Avatar } from "@/components/doctor/Avatar/Avatar";
import { IconSpark } from "@/components/icons";
import { ONLINE_CONFIG } from "@/config/doctor/online.config";
import type { OnlineRow } from "../../online.logic";
import styles from "./OnlineQueue.module.scss";

type OnlineQueueProps = {
  rows: OnlineRow[];
  activeId: string | null;
  /** True during a call: the selection can't change. */
  locked: boolean;
  onSelect: (id: string) => void;
};

/** Today's online patients; picking one shows them in the lobby. */
export function OnlineQueue({ rows, activeId, locked, onSelect }: OnlineQueueProps) {
  const { labels } = ONLINE_CONFIG;

  return (
    <section className={styles.panel}>
      <h3 className={styles.title}>{labels.queue}</h3>
      {rows.length === 0 ? (
        <p className={styles.empty}>{labels.emptyQueue}</p>
      ) : (
        <ul className={styles.list}>
          {rows.map((row) => (
            <li key={row.id}>
              <button
                type="button"
                onClick={() => onSelect(row.id)}
                disabled={locked && row.id !== activeId}
                aria-pressed={row.id === activeId}
                className={`${styles.row} ${row.id === activeId ? styles.active : ""}`}
              >
                <Avatar name={row.name} seed={row.id} />
                <div className={styles.text}>
                  <div className={styles.name}>
                    <span className={styles.truncate}>{row.title}</span>
                    {row.status === "waiting" && (
                      <span className={styles.waitingDot} title={labels.waitingDot} />
                    )}
                  </div>
                  <div className={styles.complaint}>{row.complaintLine}</div>
                  <div className={styles.meta}>
                    <span>{row.time}</span>
                    {row.mitraReady && (
                      <span className={styles.mitra}>
                        <IconSpark className={styles.mitraIcon} /> {labels.mitra}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
