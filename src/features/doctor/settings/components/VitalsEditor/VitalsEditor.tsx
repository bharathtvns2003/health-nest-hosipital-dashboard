import { IconPlus, IconTrash } from "@/components/icons";
import { SETTINGS_CONFIG } from "@/config/doctor/settings.config";
import type { VitalRow } from "../../settings.types";
import styles from "./VitalsEditor.module.scss";

type VitalsEditorProps = {
  rows: VitalRow[];
  onChange: (index: number, patch: Partial<VitalRow>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
};

/** The doctor's vitals template: which readings the vitals form asks for. */
export function VitalsEditor({ rows, onChange, onAdd, onRemove }: VitalsEditorProps) {
  const { labels } = SETTINGS_CONFIG;
  return (
    <>
      <div className={styles.rows}>
        {rows.map((row, i) => (
          <div key={i} className={styles.row}>
            <input
              value={row.label}
              placeholder={labels.vitalLabel}
              aria-label={labels.vitalLabel}
              onChange={(e) => onChange(i, { label: e.target.value })}
              className={styles.input}
            />
            <input
              value={row.unit}
              placeholder={labels.vitalUnit}
              aria-label={labels.vitalUnit}
              onChange={(e) => onChange(i, { unit: e.target.value })}
              className={styles.input}
            />
            <button type="button" onClick={() => onRemove(i)} className={styles.remove} aria-label={labels.removeVital}>
              <IconTrash className={styles.icon} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={onAdd} className={styles.add}>
        <IconPlus className={styles.icon} aria-hidden /> {labels.addVital}
      </button>
    </>
  );
}
