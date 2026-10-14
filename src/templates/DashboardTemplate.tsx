import type { ReactNode } from "react";
import type { ModuleId } from "@/constants/modules";
import styles from "./DashboardTemplate.module.scss";

type DashboardTemplateProps = {
  /** Applies the module's theme overrides from styles/themes/. */
  module: ModuleId;
  title: string;
  children?: ReactNode;
};

export function DashboardTemplate({
  module,
  title,
  children,
}: DashboardTemplateProps) {
  return (
    <main className={styles.dashboard} data-module={module}>
      <h1 className={styles.title}>{title}</h1>
      {children}
    </main>
  );
}
