import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { fillTemplate } from "@/utils/string.utils";
import type { ChipItem } from "../../consultation.types";
import { SearchSelect } from "../SearchSelect/SearchSelect";
import styles from "./ChipPicker.module.scss";

type ChipPickerProps = {
  chips: ChipItem[];
  options: readonly string[];
  addLabel: string;
  disabled?: boolean;
  onAdd: (value: string) => void;
  onRemove: (key: string) => void;
};

/** Removable chips plus a searchable "+ Add" picker (diagnoses, investigations). */
export function ChipPicker({ chips, options, addLabel, disabled = false, onAdd, onRemove }: ChipPickerProps) {
  const { removeItem, removeGlyph } = CONSULTATION_CONFIG.labels;
  const taken = new Set(chips.map((c) => c.label));

  return (
    <div className={styles.chips}>
      {chips.map((chip) => (
        <span key={chip.key} className={styles.chip}>
          {chip.label}
          {chip.meta && <span className={styles.meta}>{chip.meta}</span>}
          {!disabled && (
            <button
              type="button"
              onClick={() => onRemove(chip.key)}
              className={styles.remove}
              aria-label={fillTemplate(removeItem, { item: chip.label })}
            >
              {removeGlyph}
            </button>
          )}
        </span>
      ))}
      {!disabled && (
        <div className={styles.picker}>
          <SearchSelect
            value=""
            onChange={onAdd}
            options={options.filter((o) => !taken.has(o))}
            placeholder={addLabel}
            allowCustom
            clearOnSelect
          />
        </div>
      )}
    </div>
  );
}
