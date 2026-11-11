import { IconPlus, IconTrash } from "@/components/icons";
import { HOURS_CONFIG } from "@/config/hours.config";
import { fillTemplate } from "@/utils/string.utils";
import type { Shift, WeekRow } from "@/utils/hours.utils";
import { Switch } from "@/components/Switch/Switch";
import styles from "./WeeklyHours.module.scss";

type WeeklyHoursProps = {
  subtitle: string;
  rows: WeekRow[];
  isValid: boolean;
  isSaving: boolean;
  onToggleDay: (dayOfWeek: number, working: boolean) => void;
  onShiftChange: (dayOfWeek: number, index: number, shift: Shift) => void;
  onAddShift: (dayOfWeek: number) => void;
  onRemoveShift: (dayOfWeek: number, index: number) => void;
  onSave: () => void;
};

/** A doctor's usual week: each day off or one or more shifts (a split day). */
export function WeeklyHours(props: WeeklyHoursProps) {
  const { week: labels } = HOURS_CONFIG;

  return (
    <section className={styles.panel}>
      <h3 className={styles.title}>{labels.title}</h3>
      <p className={styles.subtitle}>{props.subtitle}</p>

      <div className={styles.days}>
        {props.rows.map((row) => (
          <div key={row.dayOfWeek} className={styles.day}>
            <div className={styles.dayName}>
              <div className={styles.name}>{row.name}</div>
              <Switch
                checked={row.isWorking}
                label={row.isWorking ? labels.working : labels.dayOff}
                onChange={() => props.onToggleDay(row.dayOfWeek, row.isWorking)}
              />
            </div>
            <div className={styles.shifts}>
              {row.shifts.map((shift, i) => (
                <div key={i} className={styles.shift}>
                  <input
                    type="time"
                    value={shift.start}
                    onChange={(e) => props.onShiftChange(row.dayOfWeek, i, { ...shift, start: e.target.value })}
                    className={styles.time}
                    aria-label={fillTemplate(labels.shiftStart, { day: row.name, n: i + 1 })}
                  />
                  <span className={styles.to}>{labels.to}</span>
                  <input
                    type="time"
                    value={shift.end}
                    onChange={(e) => props.onShiftChange(row.dayOfWeek, i, { ...shift, end: e.target.value })}
                    className={styles.time}
                    aria-label={fillTemplate(labels.shiftEnd, { day: row.name, n: i + 1 })}
                  />
                  <button
                    type="button"
                    onClick={() => props.onRemoveShift(row.dayOfWeek, i)}
                    className={styles.remove}
                    aria-label={labels.removeShift}
                  >
                    <IconTrash className={styles.icon} />
                  </button>
                </div>
              ))}
              {row.isWorking && (
                <button type="button" onClick={() => props.onAddShift(row.dayOfWeek)} className={styles.add}>
                  <IconPlus className={styles.icon} aria-hidden /> {labels.addShift}
                </button>
              )}
              {row.error && <p className={styles.error}>{row.error}</p>}
            </div>
          </div>
        ))}
      </div>

      <p className={styles.note}>{labels.note}</p>
      <button type="button" onClick={props.onSave} disabled={!props.isValid || props.isSaving} className={styles.save}>
        {props.isSaving ? labels.saving : labels.save}
      </button>
    </section>
  );
}
