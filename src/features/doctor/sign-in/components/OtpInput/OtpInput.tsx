import { useRef } from "react";
import { SIGN_IN_CONFIG } from "@/config/doctor/sign-in.config";
import { fillTemplate } from "@/utils/string.utils";
import styles from "./OtpInput.module.scss";

type OtpInputProps = {
  value: string;
  /** Receives the raw combined value; the caller keeps digits only. */
  onChange: (value: string) => void;
  length: number;
  disabled?: boolean;
};

/** One box per digit, with auto-advance, backspace to the previous box, and paste. */
export function OtpInput({ value, onChange, length, disabled }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => refs.current[Math.max(0, Math.min(i, length - 1))]?.focus();

  const setAt = (i: number, digit: string) => {
    const digits = Array.from({ length }, (_, k) => value[k] ?? "");
    digits[i] = digit;
    onChange(digits.join(""));
  };

  return (
    <div className={styles.boxes}>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={styles.box}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          disabled={disabled}
          aria-label={fillTemplate(SIGN_IN_CONFIG.labels.otpDigit, { position: i + 1, length })}
          value={value[i] ?? ""}
          // Fill boxes in order, so the code never has gaps.
          onFocus={() => {
            if (i > value.length) focus(value.length);
          }}
          onChange={(e) => {
            const digit = e.target.value.replace(/\D/g, "").slice(-1);
            setAt(i, digit);
            if (digit) focus(i + 1);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !value[i] && i > 0) focus(i - 1);
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
            if (!pasted) return;
            e.preventDefault();
            onChange(pasted);
            focus(pasted.length);
          }}
        />
      ))}
    </div>
  );
}
