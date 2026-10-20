import styles from "./LogoMark.module.scss";

/** The CareContext mark: a gradient tile with a clinical pulse glyph. */
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <span
      className={styles.mark}
      style={{ width: size, height: size, borderRadius: size * 0.28 }}
    >
      <svg
        width={size * 0.58}
        height={size * 0.58}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12h-4l-2.5 6-4-13L8 12H3" />
      </svg>
    </span>
  );
}
