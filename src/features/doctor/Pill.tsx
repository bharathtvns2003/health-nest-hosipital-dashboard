import type { ReactNode } from "react";
import type { Tint } from "./dashboard.data";
import styles from "./Pill.module.scss";

export function Pill({ tone, children }: { tone: "good" | "warn" | "muted" | "teal"; children: ReactNode }) {
  return <span className={`${styles.pill} ${styles[tone]}`}>{children}</span>;
}

export function Avatar({ init, color }: { init: string; color: Tint }) {
  return <span className={`${styles.avatar} ${styles[color]}`}>{init}</span>;
}
