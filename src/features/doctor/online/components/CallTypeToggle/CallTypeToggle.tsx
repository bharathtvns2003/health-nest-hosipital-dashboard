import { IconPhone, IconVideo } from "@/components/icons";
import { CALL_TYPES, ONLINE_CONFIG } from "@/config/doctor/online.config";
import type { CallType } from "../../online.logic";
import styles from "./CallTypeToggle.module.scss";

type CallTypeToggleProps = {
  value: CallType;
  onChange: (type: CallType) => void;
  /** Shown before the options (compact header version); omit for the large lobby version. */
  label?: string;
};

const ICONS = { video: IconVideo, audio: IconPhone } as const;

/** Video / audio segmented control. */
export function CallTypeToggle({ value, onChange, label }: CallTypeToggleProps) {
  const { callTypes } = ONLINE_CONFIG;

  return (
    <div className={`${styles.toggle} ${label ? styles.compact : styles.large}`} role="radiogroup" aria-label={label}>
      {label && <span className={styles.label}>{label}</span>}
      {CALL_TYPES.map((type) => {
        const Icon = ICONS[type];
        return (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={value === type}
            onClick={() => onChange(type)}
            className={`${styles.option} ${value === type ? styles.selected : ""}`}
          >
            <Icon className={styles.icon} />
            {label ? callTypes[type].label : callTypes[type].short}
          </button>
        );
      })}
    </div>
  );
}
