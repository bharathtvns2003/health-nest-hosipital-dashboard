import { IconShield, IconTrash } from "@/components/icons";
import {
  CONSULTATION_CONFIG,
  DURATION_UNIT_LABELS,
  DURATION_UNITS,
  FREQUENCY_CODES,
} from "@/config/doctor/consultation.config";
import type { MedicineDraft, MedicineMaster, MedicineOption } from "../../consultation.types";
import { frequencyLabel, needsDuration } from "../../consultation.utils";
import { MedicineSearch } from "../MedicineSearch/MedicineSearch";
import { SearchSelect } from "../SearchSelect/SearchSelect";
import styles from "./MedicineRow.module.scss";

type MedicineRowProps = {
  medicine: MedicineDraft;
  strengths: readonly string[];
  options: MedicineOption[];
  /** Search progress shown under the options. */
  searchNote: string | null;
  disabled?: boolean;
  /** `commit` false: a keystroke in a text field; true: save it now. */
  onChange: (patch: Partial<MedicineDraft>, commit: boolean) => void;
  onQuery: (value: string) => void;
  onPick: (name: string, master: MedicineMaster | null) => void;
  onCloseSearch: () => void;
  onRemove: () => void;
  /** An allergy alert for this medicine, shown under the row. */
  warning?: string | null;
  /** Only the draft row has an "Add to prescription" button. */
  submit?: { label: string; disabled: boolean; onSubmit: () => void };
};

/** One medicine: drug, strength, frequency code, duration, timing, SOS and instructions. */
export function MedicineRow({
  medicine,
  strengths,
  options,
  searchNote,
  disabled = false,
  onChange,
  onQuery,
  onPick,
  onCloseSearch,
  onRemove,
  warning = null,
  submit,
}: MedicineRowProps) {
  const { medicinePlaceholders: ph, timings, labels, limits } = CONSULTATION_CONFIG;
  const withDuration = needsDuration(medicine.frequencyCode, medicine.isSos);

  return (
    <div className={`${styles.row} ${warning ? styles.alert : ""}`}>
      <div className={styles.fields}>
        <MedicineSearch
          value={medicine.medicineName}
          options={options}
          note={searchNote}
          disabled={disabled}
          onQuery={onQuery}
          onPick={onPick}
          onClose={onCloseSearch}
        />
        <SearchSelect
          value={medicine.strength ?? ""}
          onChange={(strength) => onChange({ strength }, true)}
          options={strengths}
          placeholder={ph.strength}
          searchable={false}
          allowCustom
        />
        <select
          value={medicine.frequencyCode}
          disabled={disabled}
          aria-label={ph.frequency}
          onChange={(e) =>
            onChange(
              {
                frequencyCode: e.target.value,
                frequencyLabel: frequencyLabel(e.target.value),
                ...(e.target.value === "SOS" ? { isSos: true } : {}),
              },
              true,
            )
          }
          className={styles.input}
        >
          <option value="" disabled>
            {ph.frequency}
          </option>
          {FREQUENCY_CODES.map((code) => (
            <option key={code} value={code}>
              {frequencyLabel(code)}
            </option>
          ))}
        </select>
        <div className={styles.duration}>
          <input
            type="number"
            min={1}
            disabled={disabled || !withDuration}
            value={withDuration ? (medicine.durationValue ?? "") : ""}
            placeholder={ph.duration}
            aria-label={labels.duration}
            onChange={(e) => onChange({ durationValue: e.target.value ? Number(e.target.value) : null }, false)}
            onBlur={() => onChange({}, true)}
            className={`${styles.input} ${styles.qty}`}
          />
          <select
            value={medicine.durationUnit ?? DURATION_UNITS[0]}
            disabled={disabled || !withDuration}
            aria-label={labels.durationUnit}
            onChange={(e) => onChange({ durationUnit: e.target.value }, true)}
            className={`${styles.input} ${styles.unit}`}
          >
            {DURATION_UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {DURATION_UNIT_LABELS[unit]}
              </option>
            ))}
          </select>
        </div>
        <SearchSelect
          value={medicine.timing ?? ""}
          onChange={(timing) => onChange({ timing }, true)}
          options={timings}
          placeholder={ph.timing}
          searchable={false}
          allowCustom
        />
        <button type="button" onClick={onRemove} disabled={disabled} className={styles.remove} aria-label={labels.removeMedicine}>
          <IconTrash className={styles.removeIcon} />
        </button>
      </div>
      <div className={styles.extra}>
        <input
          value={medicine.instructions ?? ""}
          disabled={disabled}
          maxLength={limits.instructions}
          placeholder={labels.instructions}
          aria-label={labels.instructions}
          onChange={(e) => onChange({ instructions: e.target.value }, false)}
          onBlur={() => onChange({}, true)}
          className={`${styles.input} ${styles.instructions}`}
        />
        <label className={styles.sos}>
          <input
            type="checkbox"
            checked={medicine.isSos}
            disabled={disabled}
            onChange={(e) => onChange({ isSos: e.target.checked }, true)}
          />
          {labels.sos}
        </label>
        {submit && (
          <button type="button" onClick={submit.onSubmit} disabled={submit.disabled} className={styles.submit}>
            {submit.label}
          </button>
        )}
      </div>
      {warning && (
        <p className={styles.warning} role="alert">
          <IconShield className={styles.warningIcon} aria-hidden /> {warning}
        </p>
      )}
    </div>
  );
}
