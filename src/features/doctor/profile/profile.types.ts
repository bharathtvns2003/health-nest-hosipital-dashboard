import { PRESENCE_STATUSES } from "@/config/doctor/profile.config";
import type { AsyncStatus } from "@/utils/store.utils";

export type PresenceStatus = (typeof PRESENCE_STATUSES)[number];

export type StaffType = "DOCTOR" | "FACILITY_ADMIN" | "FRONT_DESK";

/** GET /api/staff/profiles/me: the caller's own profile at the acting facility. */
export type StaffProfile = {
  staffId: string;
  userId: string;
  facilityId: string;
  staffType: StaffType;
  fullName: string;
  specialty: string | null;
  registrationNo: string | null;
  qualification: string | null;
  experienceYears: number | null;
  consultationFee: number | null;
  roomNumber: string | null;
  phone: string | null;
  email: string | null;
  languages: string | null;
  slotDurationMinutes: number;
  /** A JSON array as a string, e.g. '[{"key":"bp","label":"BP","unit":"mmHg"}]'. */
  vitalsTemplate: string | null;
  status: "ACTIVE" | "ON_LEAVE" | "INACTIVE";
  currentStatus: PresenceStatus;
};

/** PATCH /api/staff/profiles/{staffId}: any subset of the profile, plus the signature (never returned). */
export type ProfileUpdate = Partial<
  Omit<StaffProfile, "staffId" | "userId" | "facilityId" | "staffType" | "status" | "currentStatus">
> & { digitalSignature?: string };

export type ProfileState = {
  data: StaffProfile | null;
  status: AsyncStatus;
  error: string | null;
  saveStatus: AsyncStatus;
  saveError: string | null;
  signOutStatus: AsyncStatus;
};
