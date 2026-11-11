import styles from "./Switch.module.scss";

type SwitchProps = { checked: boolean; label: string; onChange: (checked: boolean) => void };

/** On/off toggle with its label (working day / day off). */
export function Switch({ checked, label, onChange }: SwitchProps) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={styles.button}>
      <span className={`${styles.track} ${checked ? styles.on : ""}`}>
        <span className={styles.knob} />
      </span>
      {label}
    </button>
  );
}
