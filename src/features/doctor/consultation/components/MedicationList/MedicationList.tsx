import { IconTrash } from "@/components/icons";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import type { Medicine, MedicineField } from "../../consultation.logic";
import { SearchSelect } from "../SearchSelect/SearchSelect";
import styles from "./MedicationList.module.scss";

type MedicationListProps = {
  medicines: Medicine[];
  drugNames: readonly string[];
  strengthOptions: (drugName: string) => readonly string[];
  onEdit: (id: string, field: MedicineField, value: string) => void;
  onRemove: (id: string) => void;
};

/** One editable row per medicine: drug, strength, frequency, duration, timing. */
export function MedicationList({
  medicines,
  drugNames,
  strengthOptions,
  onEdit,
  onRemove,
}: MedicationListProps) {
  const { medicineColumns: cols, medicinePlaceholders: ph, frequencies, durations, timings, labels } =
    CONSULTATION_CONFIG;

  return (
    <div>
      <div className={styles.head}>
        <span>{cols.name}</span>
        <span>{cols.strength}</span>
        <span>{cols.frequency}</span>
        <span>{cols.duration}</span>
        <span>{cols.timing}</span>
        <span />
      </div>
      <div className={styles.rows}>
        {medicines.map((m) => (
          <div key={m.id} className={styles.row}>
            <SearchSelect
              value={m.name}
              onChange={(v) => onEdit(m.id, "name", v)}
              options={drugNames}
              placeholder={ph.name}
              allowCustom
            />
            <SearchSelect
              value={m.strength}
              onChange={(v) => onEdit(m.id, "strength", v)}
              options={strengthOptions(m.name)}
              placeholder={ph.strength}
              searchable={false}
              allowCustom
            />
            <SearchSelect
              value={m.frequency}
              onChange={(v) => onEdit(m.id, "frequency", v)}
              options={frequencies}
              placeholder={ph.frequency}
              searchable={false}
            />
            <SearchSelect
              value={m.duration}
              onChange={(v) => onEdit(m.id, "duration", v)}
              options={durations}
              placeholder={ph.duration}
              searchable={false}
            />
            <SearchSelect
              value={m.timing}
              onChange={(v) => onEdit(m.id, "timing", v)}
              options={timings}
              placeholder={ph.timing}
              searchable={false}
            />
            <button
              type="button"
              onClick={() => onRemove(m.id)}
              className={styles.remove}
              aria-label={labels.removeMedicine}
            >
              <IconTrash className={styles.removeIcon} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
