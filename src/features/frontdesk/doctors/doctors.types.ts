import type { DESK_DOCTORS_CONFIG, DOCTOR_PRESENCES } from "@/config/frontdesk/doctors.config";
import type { AsyncState } from "@/utils/store.utils";

export type DoctorPresence = (typeof DOCTOR_PRESENCES)[number];
export type PresenceTone = (typeof DESK_DOCTORS_CONFIG.presences)[DoctorPresence]["tone"];

/** One entry of GET /api/departments (§4.1). */
export type Department = { code: string; name: string };

/** A block of a doctor's hours on a date (§5.1). Times are "HH:mm:ss". */
export type DeskSitting = { start: string; end: string; tokensIssued: number; nextToken: number; waiting: number };

/** One entry of GET …/desk/doctors?date= (§5.1). */
export type DeskDoctor = {
  staffId: string;
  fullName: string;
  department: string | null;
  departmentName: string | null;
  specialty: string | null;
  roomNumber: string | null;
  consultationFeePaise: number | null;
  status: "ACTIVE" | "ON_LEAVE";
  currentStatus: DoctorPresence;
  sittings: DeskSitting[];
  tokensIssued: number;
  waiting: number;
};

export type DeskDoctorsState = {
  departments: AsyncState<Department[]>;
  /** By date: today's for the side panel, and whatever day the token dialog shows. */
  byDate: Record<string, AsyncState<DeskDoctor[]>>;
};

export type SittingView = {
  start: string;
  /** "9:00 am – 1:00 pm" */
  label: string;
  /** "3 tokens · next #5 · 1 waiting" */
  meta: string;
  nextToken: number;
  /** Today's sitting that has already ended (still allowed, but not offered first). */
  isOver: boolean;
};

export type DoctorOption = {
  staffId: string;
  name: string;
  department: string | null;
  departmentName: string;
  specialty: string;
  /** "Cardiology · Room 12" */
  meta: string;
  room: string | null;
  presenceLabel: string;
  presenceTone: PresenceTone;
  sittings: SittingView[];
};

export type DoctorsView = { isLoading: boolean; error: string | null; doctors: DoctorOption[] };
