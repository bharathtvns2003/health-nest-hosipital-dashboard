import { MODULES, MODULE_IDS, type ModuleId } from "@/constants/modules";

export function isModuleId(value: string): value is ModuleId {
  return Object.hasOwn(MODULES, value);
}

/** Returns the module whose basePath owns `pathname`, if any. */
export function findModuleForPath(pathname: string): ModuleId | undefined {
  return MODULE_IDS.find((id) => {
    const base = MODULES[id].basePath;
    return pathname === base || pathname.startsWith(`${base}/`);
  });
}
