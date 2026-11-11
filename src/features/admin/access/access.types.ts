import type { PlatformMe } from "@/features/auth/workspace/workspace.types";
import type { AsyncState } from "@/utils/store.utils";

export type { PlatformMe };

export type AccessState = AsyncState<PlatformMe | null>;

/** Where the console's check stands: signed in and a super admin is "allowed". */
export type AccessPhase = "checking" | "allowed" | "denied" | "failed";
