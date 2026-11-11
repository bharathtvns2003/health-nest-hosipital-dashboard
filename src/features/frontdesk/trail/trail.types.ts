import type { TRAIL_CONFIG, TRAIL_KINDS } from "@/config/frontdesk/trail.config";

export type TrailKind = (typeof TRAIL_KINDS)[number];

/** One entry of GET …/desk/trail (contract §13.1). */
export type TrailEntry = {
  auditId: string;
  at: string;
  kind: TrailKind;
  staff: { id: string; fullName: string; phone: string };
  patient: { id: string; fullName: string; phone: string };
  consentType: string | null;
  reason: string | null;
  visitId: string | null;
  token: number | null;
  visitDate: string | null;
};

export type TrailRange = { from: string; to: string };

export type TrailRow = {
  auditId: string;
  at: string;
  kindLabel: string;
  kindTone: (typeof TRAIL_CONFIG.kinds)[TrailKind]["tone"];
  staff: string;
  patient: string;
  detail: string;
};
