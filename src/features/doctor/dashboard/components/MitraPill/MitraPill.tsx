import { Pill } from "@/components/doctor/Pill/Pill";
import { IconSpark } from "@/components/icons";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import type { MitraReadiness } from "../../dashboard.types";
import styles from "./MitraPill.module.scss";

/** Whether the visit's AI summary can be opened yet. */
export function MitraPill({ readiness }: { readiness: MitraReadiness }) {
  const mitra = DASHBOARD_CONFIG.mitra[readiness];
  if (readiness === "notApplicable") return <span className={styles.none}>{mitra.label}</span>;
  return (
    <Pill tone={mitra.tone}>
      {mitra.spark && <IconSpark className={styles.icon} aria-hidden />}
      {mitra.label}
    </Pill>
  );
}
