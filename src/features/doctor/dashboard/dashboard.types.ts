import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import type { APPOINTMENT_STATUSES } from "@/constants/enums";
import type { KPI_IDS, MITRA_READINESS, QUEUE_ACTIONS } from "@/config/doctor/dashboard.config";
import type { AsyncState, AsyncStatus } from "@/utils/store.utils";

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export type KpiId = (typeof KPI_IDS)[number];

export type MitraReadiness = (typeof MITRA_READINESS)[number];

export type QueueAction = (typeof QUEUE_ACTIONS)[number];

/** GET /api/doctor/dashboard/stats */
export type DashboardStats = { patientsToday: number; waiting: number; avgConsultTimeSeconds: number };

/** One entry of GET /api/doctor/dashboard/queue (also the shape of GET /api/appointments/{id}). */
export type QueueItem = {
  appointmentId: string;
  patientId: string;
  patientName: string;
  appointmentType: "IN_PERSON";
  scheduledTime: string;
  status: AppointmentStatus;
  checkedInAt: string | null;
  queueNumber: number | null;
  chiefComplaint: string | null;
  /**
   * The visit's consultation, once started. Requested from the backend (not in
   * the contract yet); until it arrives the app falls back to the id it remembers.
   */
  consultationId?: string | null;
};

/** One entry of GET /api/doctor/dashboard/week-chart: Monday to Sunday, IST. */
export type WeekChartDay = { day: string; date: string; count: number };

/** POST /api/doctor/consultations response, as far as the dashboard needs it. */
export type StartedConsultation = { consultationId: string; appointmentId: string };


export type Kpi = { id: KpiId; value: string; trend?: string; tone?: "good" | "warn" };

export type QueueRow = QueueItem & {
  number: string;
  time: string;
  checkedInLabel: string | null;
  complaint: string;
  statusLabel: string;
  statusTone: (typeof DOCTOR_COMMON_CONFIG.appointmentStatuses)[AppointmentStatus]["tone"];
  action: QueueAction;
  summaryHref: string;
  resumeHref: string | null;
  /** "25 min late" for a patient who hasn't arrived yet, else null. */
  lateLabel: string | null;
};

/** A week-chart bar; `heightPercent` is relative to the busiest day. */
export type WeekBar = {
  date: string;
  label: string;
  ariaLabel: string;
  heightPercent: number;
  isToday: boolean;
};

export type DashboardState = {
  stats: AsyncState<DashboardStats | null>;
  queue: AsyncState<QueueItem[]>;
  week: AsyncState<WeekChartDay[]>;
  /** The Start / Cancel the doctor last pressed. */
  action: { appointmentId: string | null; status: AsyncStatus; error: string | null; consultationId: string | null };
};
