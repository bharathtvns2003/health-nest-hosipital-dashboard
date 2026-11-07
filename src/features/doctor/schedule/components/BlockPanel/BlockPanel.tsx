import { SCHEDULE_CONFIG } from "@/config/doctor/schedule.config";
import type { BlockedRange } from "../../schedule.types";
import styles from "./BlockPanel.module.scss";

type BlockPanelProps = {
  selectionLabel: string | null;
  reason: string;
  blocked: BlockedRange[];
  isSaving: boolean;
  onReason: (value: string) => void;
  onClear: () => void;
  onBlock: () => void;
  onUnblock: (blockIds: string[]) => void;
};

/** Blocks the selected run of slots, and lists the day's blocks with a way to re-open them. */
export function BlockPanel(props: BlockPanelProps) {
  const { day: labels, reasonMax } = SCHEDULE_CONFIG;

  return (
    <>
      {props.selectionLabel && (
        <section className={styles.panel}>
          <h3 className={styles.title}>{labels.blockTitle}</h3>
          <p className={styles.range}>{props.selectionLabel}</p>
          <label className={styles.field}>
            <span className={styles.label}>{labels.reason}</span>
            <input
              value={props.reason}
              maxLength={reasonMax}
              placeholder={labels.reasonPlaceholder}
              onChange={(e) => props.onReason(e.target.value)}
              className={styles.input}
            />
          </label>
          <div className={styles.actions}>
            <button type="button" onClick={props.onClear} className={styles.outline}>
              {labels.clear}
            </button>
            <button type="button" onClick={props.onBlock} disabled={props.isSaving} className={styles.primary}>
              {props.isSaving ? labels.blocking : labels.block}
            </button>
          </div>
        </section>
      )}
      {props.blocked.length > 0 && (
        <section className={styles.panel}>
          <h3 className={styles.title}>{labels.blockedTitle}</h3>
          <ul className={styles.list}>
            {props.blocked.map((b) => (
              <li key={b.key} className={styles.item}>
                <span>{b.label}</span>
                <button type="button" disabled={props.isSaving} onClick={() => props.onUnblock(b.blockIds)} className={styles.link}>
                  {labels.unblock}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
