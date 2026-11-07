import styles from "./ErrorMessage.module.scss";

type ErrorMessageProps = {
  /** Already-friendly text (toErrorMessage); nothing renders when null. */
  message: string | null;
  /** inline: red text under a form or list; banner: a tinted box for a page-level failure. */
  variant?: "inline" | "banner";
  /** Spacing from the surrounding layout only; the look comes from the variant. */
  className?: string;
  /** Shows a close button (banner only). */
  onDismiss?: () => void;
  dismissLabel?: string;
  dismissGlyph?: string;
};

/** The one way a failed request is shown to the user. */
export function ErrorMessage({
  message,
  variant = "inline",
  className = "",
  onDismiss,
  dismissLabel,
  dismissGlyph,
}: ErrorMessageProps) {
  if (!message) return null;
  return (
    <p className={`${styles[variant]} ${className}`} role="alert">
      <span>{message}</span>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className={styles.dismiss} aria-label={dismissLabel}>
          {dismissGlyph}
        </button>
      )}
    </p>
  );
}
