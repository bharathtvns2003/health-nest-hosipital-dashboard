import { MODULES, MODULE_IDS, type ModuleId } from "@/constants/modules";
import { isPathWithin } from "./path.utils";

export function isModuleId(value: string): value is ModuleId {
  return Object.hasOwn(MODULES, value);
}

/** Returns the module whose basePath owns `pathname`, if any. */
export function findModuleForPath(pathname: string): ModuleId | undefined {
  return MODULE_IDS.find((id) => isPathWithin(pathname, MODULES[id].basePath));
}
