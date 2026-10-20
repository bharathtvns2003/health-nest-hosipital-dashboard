import { Suspense } from "react";
import { connection } from "next/server";
import { ModuleCard } from "@/components/ModuleCard/ModuleCard";
import { getEnabledModules } from "@/config/modules";
import { MODULES } from "@/constants/modules";
import styles from "./page.module.scss";

export default function Home() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Care Context</h1>
      <p className={styles.subtitle}>Choose a module.</p>
      <Suspense fallback={null}>
        <ModuleList />
      </Suspense>
    </main>
  );
}

async function ModuleList() {
  // Read ENABLED_MODULES per request instead of baking it in at build time.
  await connection();
  const enabled = getEnabledModules();

  if (enabled.length === 0) {
    return (
      <p className={styles.error}>
        No modules are enabled. Set ENABLED_MODULES in your environment.
      </p>
    );
  }

  return (
    <ul className={styles.grid}>
      {enabled.map((id) => (
        <li key={id}>
          <ModuleCard module={MODULES[id]} />
        </li>
      ))}
    </ul>
  );
}
