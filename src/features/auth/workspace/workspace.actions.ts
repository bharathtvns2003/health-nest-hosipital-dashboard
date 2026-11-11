import { createAsyncActions } from "@/utils/store.utils";
import type { WorkspaceAccess } from "./workspace.types";

/** The account's facility roles and whether it is a super admin. */
export const fetchWorkspaces = createAsyncActions<void, WorkspaceAccess>("auth/workspace/fetch");

/** Logs out on the server (best effort) and forgets the session here. */
export const signOut = createAsyncActions<void, void>("auth/workspace/signOut");
