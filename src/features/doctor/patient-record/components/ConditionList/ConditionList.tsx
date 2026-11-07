import { Pill } from "@/components/doctor/Pill/Pill";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import type { ConditionRow } from "../../patient-record.types";
import styles from "./ConditionList.module.scss";

export function ConditionList({ rows }: { rows: ConditionRow[] }) {
  const { labels } = PATIENT_RECORD_CONFIG;
  return (
    <>
      {rows.length === 0 ? (
        <p className={styles.empty}>{labels.noConditions}</p>
      ) : (
        <ul className={styles.list}>
          {rows.map((row) => (
            <li key={row.key} className={styles.row}>
              <div className={styles.text}>
                <div className={styles.name}>{row.name}</div>
                <div className={styles.detail}>{row.detail}</div>
              </div>
              <Pill tone={row.tag.tone}>{row.tag.label}</Pill>
            </li>
          ))}
        </ul>
      )}
      <p className={styles.note}>{labels.conditionsNote}</p>
    </>
  );
}
