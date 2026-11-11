import { IconGrid, IconList, IconPlus } from "@/components/icons";
import { Select } from "@/components/frontdesk/Select/Select";
import { APPOINTMENTS_CONFIG, TIME_RANGES, VIEW_MODES } from "@/config/frontdesk/appointments.config";
import { APPOINTMENT_STATUSES } from "@/constants/enums";
import type {
  AppointmentFilters,
  DoctorFilterOption,
  FilterSummary,
  StatusFilter,
  TimeRange,
  ViewMode,
} from "../../appointments.types";
import styles from "./Toolbar.module.scss";

const VIEW_ICONS: Record<ViewMode, typeof IconList> = { list: IconList, calendar: IconGrid };

type ToolbarProps = {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  doctors: DoctorFilterOption[];
  filters: AppointmentFilters;
  onFiltersChange: (change: Partial<AppointmentFilters>) => void;
  summary: FilterSummary;
  onBook: () => void;
};

/** List / calendar switch, the doctor, day and status filters, and the Book button. */
export function Toolbar({ viewMode, onViewModeChange, doctors, filters, onFiltersChange, summary, onBook }: ToolbarProps) {
  const { toolbar, statuses, labels } = APPOINTMENTS_CONFIG;

  return (
    <>
    <div className={styles.bar}>
      <div className={styles.toggle} role="group" aria-label={toolbar.viewLabel}>
        {VIEW_MODES.map((mode) => {
          const Icon = VIEW_ICONS[mode];
          return (
            <button
              key={mode}
              type="button"
              aria-pressed={viewMode === mode}
              className={`${styles.toggleButton} ${viewMode === mode ? styles.toggleActive : ""}`}
              onClick={() => onViewModeChange(mode)}
            >
              <Icon className={styles.icon} aria-hidden />
              {toolbar.views[mode]}
            </button>
          );
        })}
      </div>

      <Select
        variant="chip"
        className={styles.chip}
        aria-label={toolbar.doctorLabel}
        value={filters.doctorId}
        onChange={(e) => onFiltersChange({ doctorId: e.target.value })}
      >
        <option value="">{toolbar.allDoctors}</option>
        {doctors.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </Select>

      <Select
        variant="chip"
        className={styles.chip}
        aria-label={toolbar.rangeLabel}
        value={filters.range}
        onChange={(e) => onFiltersChange({ range: e.target.value as TimeRange })}
      >
        {TIME_RANGES.map((range) => (
          <option key={range} value={range}>
            {toolbar.ranges[range]}
          </option>
        ))}
      </Select>

      <Select
        variant="chip"
        className={styles.chip}
        aria-label={toolbar.statusLabel}
        value={filters.status}
        onChange={(e) => onFiltersChange({ status: e.target.value as StatusFilter })}
      >
        <option value="ALL">{toolbar.allStatuses}</option>
        {APPOINTMENT_STATUSES.map((status) => (
          <option key={status} value={status}>
            {statuses[status].label}
          </option>
        ))}
      </Select>

      <button type="button" className={styles.book} onClick={onBook}>
        <IconPlus className={styles.icon} aria-hidden />
        <span className={styles.bookLabel}>{toolbar.book}</span>
      </button>
    </div>
    <div className={styles.summary}>
      <span aria-live="polite">{summary.label}</span>
      {summary.isFiltered && (
        <button type="button" className={styles.clear} onClick={summary.onClear}>
          {labels.clearFilters}
        </button>
      )}
    </div>
    </>
  );
}
