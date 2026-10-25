import type { ReactNode } from "react";
import { IconShield, IconSpark } from "@/components/icons";
import styles from "./Callout.module.scss";

type CalloutProps = {
  /** info: AI summary; danger: safety-critical (allergies). */
  tone: "info" | "danger";
  children: ReactNode;
};

const ICONS = { info: IconSpark, danger: IconShield };

/** Full-width highlighted strip at the top of the summary. */
export function Callout({ tone, children }: CalloutProps) {
  const Icon = ICONS[tone];
  return (
    <div className={`${styles.callout} ${styles[tone]}`}>
      <Icon className={styles.icon} />
      <p>{children}</p>
    </div>
  );
}
