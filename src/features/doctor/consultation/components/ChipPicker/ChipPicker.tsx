import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { fillTemplate } from "@/utils/string.utils";
import { SearchSelect } from "../SearchSelect/SearchSelect";
import styles from "./ChipPicker.module.scss";

type ChipPickerProps = {
  values: string[];
  options: readonly string[];
  addLabel: string;
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
};

/** Removable chips plus a searchable "+ Add" picker (diagnoses, investigations). */
export function ChipPicker({ values, options, addLabel, onAdd, onRemove }: ChipPickerProps) {
  const { removeItem, removeGlyph } = CONSULTATION_CONFIG.labels;

  return (
    <div className={styles.chips}>
      {values.map((value) => (
        <span key={value} className={styles.chip}>
          {value}
          <button
            type="button"
            onClick={() => onRemove(value)}
            className={styles.remove}
            aria-label={fillTemplate(removeItem, { item: value })}
          >
            {removeGlyph}
          </button>
        </span>
      ))}
      <div className={styles.picker}>
        <SearchSelect
          value=""
          onChange={onAdd}
          options={options.filter((o) => !values.includes(o))}
          placeholder={addLabel}
          allowCustom
          clearOnSelect
        />
      </div>
    </div>
  );
}
