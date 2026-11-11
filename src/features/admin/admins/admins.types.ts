import type { AsyncState, AsyncStatus } from "@/utils/store.utils";

/* ---- API (front-desk-api-contract.md §15.2–15.4) ---- */

/** One entry of GET /api/platform/admins; also what POST answers with. */
export type PlatformAdmin = {
  userId: string;
  phone: string;
  fullName: string | null;
  status: "ACTIVE" | "REMOVED";
  addedBy: string;
  addedAt: string;
};

/** POST /api/platform/admins (§15.3): `phone` is E.164. The console never sends X-Admin-Key. */
export type AddAdminRequest = { phone: string; fullName?: string };

/* ---- Action payloads and state ---- */

export type AdminChange = "add" | "remove";

/** The admin to remove, with the name the toast shows. */
export type RemoveAdminRequest = { userId: string; name: string };

export type AdminNotice = { change: AdminChange; userId: string; name: string };

export type AdminsState = {
  list: AsyncState<PlatformAdmin[]>;
  save: { change: AdminChange | null; status: AsyncStatus; error: string | null };
  notice: AdminNotice | null;
};

/* ---- View types ---- */

export type AdminRow = {
  userId: string;
  /** The name, or a note that the account has none yet. */
  name: string;
  hasName: boolean;
  phone: string;
  addedLabel: string;
  isYou: boolean;
};

/** The add form, as typed. `phone` is the 10 digits. */
export type AdminDraft = { phone: string; fullName: string };

export type AdminDialog = { kind: "add" } | { kind: "remove"; admin: AdminRow };
