import { FACILITIES_CONFIG } from "@/config/admin/facilities.config";
import type { FacilityFilter, FacilityFilterOption } from "../../facilities.types";
import styles from "./StatusFilter.module.scss";

type StatusFilterProps = {
  options: FacilityFilterOption[];
  onChange: (filter: FacilityFilter) => void;
};

/** All / Active / Suspended, with how many facilities each holds. */
export function StatusFilter({ options, onChange }: StatusFilterProps) {
  return (
    <div className={styles.chips} role="group" aria-label={FACILITIES_CONFIG.filterLabel}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.isActive}
          className={`${styles.chip} ${option.isActive ? styles.active : ""}`}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
