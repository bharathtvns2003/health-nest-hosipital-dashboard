import { MODULE_IDS, type ModuleId } from "@/constants/modules";
import { isModuleId } from "@/utils/modules";

/**
 * Reads ENABLED_MODULES at request time (server only), e.g.
 *   ENABLED_MODULES=doctor
 *   ENABLED_MODULES=doctor,nurse
 *   ENABLED_MODULES=all
 * Unset or empty enables every module.
 */
export function getEnabledModules(): ModuleId[] {
  const raw = process.env.ENABLED_MODULES?.trim();
  if (!raw || raw === "all") return MODULE_IDS;

  const enabled = new Set<ModuleId>();
  for (const entry of raw.split(",")) {
    const id = entry.trim().toLowerCase();
    if (!id) continue;
    if (isModuleId(id)) enabled.add(id);
    else
      console.warn(
        `[modules] Unknown module "${id}" in ENABLED_MODULES. Known: ${MODULE_IDS.join(", ")}`,
      );
  }
  return [...enabled];
}

export function isModuleEnabled(id: ModuleId): boolean {
  return getEnabledModules().includes(id);
}
