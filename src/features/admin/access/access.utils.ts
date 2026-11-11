import type { AccessPhase, AccessState } from "./access.types";

/** A load in flight counts as checking, so an earlier account's answer never opens the console. */
export function toAccessPhase({ data, status }: AccessState): AccessPhase {
  if (status === "failed") return "failed";
  if (status !== "succeeded" || !data) return "checking";
  return data.platformAdmin ? "allowed" : "denied";
}
