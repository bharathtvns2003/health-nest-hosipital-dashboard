import type { ReactNode } from "react";
import styles from "./FrontdeskHeader.module.scss";

type FrontdeskHeaderProps = {
  title: string;
  /** Page-specific content shown right after the title (date badge, chips). */
  children?: ReactNode;
  /** Shown on the right (search, buttons). */
  actions?: ReactNode;
};

/** Top bar of a front desk workspace page. Every page renders one first. */
export function FrontdeskHeader({ title, children, actions }: FrontdeskHeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      {children}
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
