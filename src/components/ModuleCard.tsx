import Link from "next/link";
import type { ModuleDefinition } from "@/constants/modules";
import styles from "./ModuleCard.module.scss";

export function ModuleCard({ module }: { module: ModuleDefinition }) {
  return (
    <Link href={module.basePath} className={styles.card}>
      <h2 className={styles.name}>{module.name}</h2>
      <p className={styles.description}>{module.description}</p>
    </Link>
  );
}
