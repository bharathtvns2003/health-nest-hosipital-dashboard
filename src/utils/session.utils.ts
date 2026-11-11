import { API_CONFIG } from "@/config/api";
import type { STAFF_TYPES } from "@/config/auth/workspace.config";

// Browser-only persistence for the signed-in session. Every read is guarded:
// on the server (prerender) and in private windows storage may be missing.

export type AuthTokens = { accessToken: string; refreshToken: string };

/** Who is signed in and in which workspace; set after sign-in and the workspace choice. */
export type StoredSession = {
  staffId: string;
  /** The role this session works as: decides which module's pages it may open. */
  staffType: (typeof STAFF_TYPES)[number];
  facilityId: string;
  facilityName: string;
  /** The account has other workspaces (roles or facilities): the sidebar offers a switch. */
  canSwitch: boolean;
};

const { storageKeys } = API_CONFIG;

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked: the session simply won't survive a reload
  }
}

export const getTokens = () => read<AuthTokens>(storageKeys.tokens);
export const setTokens = (tokens: AuthTokens | null) => write(storageKeys.tokens, tokens);

export const getStoredSession = () => read<StoredSession>(storageKeys.session);
export const setStoredSession = (session: StoredSession | null) => write(storageKeys.session, session);

/**
 * Signs out locally: tokens and session. The remembered consultation ids stay,
 * filed under each doctor, so signing out never strands a visit in progress.
 */
export function clearSessionStorage() {
  setTokens(null);
  setStoredSession(null);
}

/** staffId -> appointmentId -> consultationId */
type ConsultationMemory = Record<string, Record<string, string>>;

/**
 * The backend does not yet return a consultationId with the queue or an
 * appointment, so the id from "start consultation" is remembered here, per
 * doctor and appointment, to let the doctor resume. A consultationId sent by
 * the backend always wins over this (see resolveConsultationId).
 */
export function rememberConsultation(staffId: string, appointmentId: string, consultationId: string) {
  const memory = read<ConsultationMemory>(storageKeys.consultations) ?? {};
  write(storageKeys.consultations, { ...memory, [staffId]: { ...memory[staffId], [appointmentId]: consultationId } });
}

export function recallConsultation(staffId: string | null, appointmentId: string): string | null {
  if (!staffId) return null;
  const memory = read<ConsultationMemory>(storageKeys.consultations);
  // Older builds stored a flat appointmentId -> consultationId map; read it too.
  const flat = memory?.[appointmentId];
  return memory?.[staffId]?.[appointmentId] ?? (typeof flat === "string" ? flat : null);
}

/** The consultation to open for a visit: the backend's id when it sends one, else the one this browser remembers. */
export function resolveConsultationId(
  staffId: string | null,
  appointment: { appointmentId: string; consultationId?: string | null },
): string | null {
  return appointment.consultationId ?? recallConsultation(staffId, appointment.appointmentId);
}

/** GET consultation does not say whether a handwritten Rx was uploaded; remember it per consultation. */
export function rememberHandwritten(consultationId: string) {
  const list = read<string[]>(storageKeys.handwritten) ?? [];
  if (!list.includes(consultationId)) write(storageKeys.handwritten, [...list, consultationId]);
}

export function hasHandwritten(consultationId: string): boolean {
  return (read<string[]>(storageKeys.handwritten) ?? []).includes(consultationId);
}
