import { ADMIN_COMMON } from "@/config/admin/common.config";
import { toDigits } from "@/utils/phone.utils";
import styles from "./PhoneInput.module.scss";

type PhoneInputProps = {
  /** The 10 digits typed so far. */
  value: string;
  onChange: (digits: string) => void;
  required?: boolean;
};

/** A login phone: "+91" then 10 digits; anything else typed is dropped. */
export function PhoneInput({ value, onChange, required = false }: PhoneInputProps) {
  return (
    <span className={styles.box}>
      <span className={styles.prefix} aria-hidden>
        {ADMIN_COMMON.phone.prefix}
      </span>
      <input
        className={styles.input}
        type="tel"
        inputMode="numeric"
        autoComplete="off"
        required={required}
        placeholder={ADMIN_COMMON.phone.placeholder}
        value={value}
        onChange={(e) => onChange(toDigits(e.target.value))}
      />
    </span>
  );
}
