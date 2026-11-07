import { IconCalendar, IconTrash } from "@/components/icons";
import { OVERRIDE_TYPES, SCHEDULE_CONFIG } from "@/config/doctor/schedule.config";
import type { OverrideDraft, OverrideRow, OverrideType } from "../../schedule.types";
import styles from "./DateChanges.module.scss";

type DateChangesProps = {
  rows: OverrideRow[];
  minDate: string;
  form: OverrideDraft;
  isSaving: boolean;
  onFormChange: (patch: Partial<OverrideDraft>) => void;
  onSubmit: () => void;
  onDelete: (overrideId: string) => void;
};

/** One-off changes to the usual week: a day off, different hours, or extra hours. */
export function DateChanges({ rows, minDate, form, isSaving, onFormChange, onSubmit, onDelete }: DateChangesProps) {
  const { overrides: labels, overrideTypes, reasonMax } = SCHEDULE_CONFIG;
  const timed = form.overrideType !== "DAY_OFF";

  return (
    <div className={styles.grid}>
      <section className={styles.panel}>
        <h3 className={styles.title}>{labels.title}</h3>
        <p className={styles.subtitle}>{labels.subtitle}</p>
        {rows.length === 0 ? (
          <p className={styles.empty}>{labels.empty}</p>
        ) : (
          <ul className={styles.list}>
            {rows.map((row) => (
              <li key={row.overrideId} className={styles.row}>
                <span className={styles.tile}>
                  <IconCalendar className={styles.icon} aria-hidden />
                </span>
                <span className={styles.text}>
                  <span className={styles.label}>{row.label}</span>
                  {row.reason && <span className={styles.reason}>{row.reason}</span>}
                </span>
                <button type="button" onClick={() => onDelete(row.overrideId)} className={styles.remove} aria-label={labels.remove}>
                  <IconTrash className={styles.icon} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className={styles.note}>{labels.note}</p>
      </section>

      <section className={styles.panel}>
        <h3 className={styles.title}>{labels.formTitle}</h3>
        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          <label className={styles.field}>
            <span className={styles.fieldLabel}>{labels.date}</span>
            <input
              type="date"
              required
              min={minDate}
              value={form.overrideDate}
              onChange={(e) => onFormChange({ overrideDate: e.target.value })}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>{labels.change}</span>
            <select
              value={form.overrideType}
              onChange={(e) => onFormChange({ overrideType: e.target.value as OverrideType })}
              className={styles.input}
            >
              {OVERRIDE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {overrideTypes[type]}
                </option>
              ))}
            </select>
          </label>
          {timed && (
            <div className={styles.times}>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>{labels.from}</span>
                <input type="time" required value={form.start} onChange={(e) => onFormChange({ start: e.target.value })} className={styles.input} />
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>{labels.to}</span>
                <input type="time" required value={form.end} onChange={(e) => onFormChange({ end: e.target.value })} className={styles.input} />
              </label>
            </div>
          )}
          {form.overrideType === "EXTRA_HOURS" && <p className={styles.note}>{labels.extraNote}</p>}
          <label className={styles.field}>
            <span className={styles.fieldLabel}>{labels.reason}</span>
            <input
              maxLength={reasonMax}
              value={form.reason}
              placeholder={labels.reasonPlaceholder}
              onChange={(e) => onFormChange({ reason: e.target.value })}
              className={styles.input}
            />
          </label>
          <button type="submit" disabled={isSaving} className={styles.save}>
            {isSaving ? labels.saving : labels.save}
          </button>
        </form>
      </section>
    </div>
  );
}
