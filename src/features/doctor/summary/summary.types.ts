import type { MitraReadiness, QueueItem } from "@/features/doctor/dashboard/dashboard.types";
import type { AsyncState } from "@/utils/store.utils";

/** GET /api/appointments/{appointmentId}: the fields this page uses match a queue entry. */
export type Appointment = QueueItem;

/** GET /api/doctor/patients/{patientId}/ai-summary?appointmentId= (contract §13). */
export type AiSummary = {
  summaryId: string;
  summaryText: string;
  summaryType: "PRE_CONSULT";
  modelVersion: string;
  generatedAt: string;
};

export type AiSummaryRequest = { patientId: string; appointmentId: string };

/** A summary tagged with its visit, so an answer for another visit is ignored. */
export type ForAppointment<T> = { appointmentId: string; data: T };

/** Whether a visit's summary exists yet, learned by asking for it (it never fails). */
export type MitraProbe = { appointmentId: string; readiness: MitraReadiness };

export type MitraState = "loading" | "ready" | "preparing" | "closed" | "unavailable";

export type MitraView = {
  state: MitraState;
  body: string | null;
  review: string[];
  meta: string | null;
  /** Set when vitals were recorded after the summary was written: its figures may be out of date. */
  outdated: string | null;
};

export type ReasonView = { complaint: string; meta: string };

export type SummaryState = {
  appointmentId: string | null;
  appointment: AsyncState<Appointment | null>;
  mitra: AsyncState<AiSummary | null>;
  /** Mitra readiness per visit, for every page that lists visits (the dashboard queue). */
  readiness: Record<string, MitraReadiness>;
};
