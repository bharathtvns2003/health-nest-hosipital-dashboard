import type { AvailabilitySlot, Override, OverrideRequest } from "@/utils/hours.utils";
import type { AsyncState, AsyncStatus } from "@/utils/store.utils";

/** Which write went through last; drives the toast and the reload. */
export type HoursChange = "week" | "overrideSaved" | "overrideDeleted";

export type SaveWeekRequest = { staffId: string; slots: AvailabilitySlot[] };
export type OverridesRequest = { staffId: string; from: string; to: string };
export type CreateOverrideRequest = { staffId: string; body: OverrideRequest };

export type DoctorHoursState = {
  /** The doctor whose hours are loaded; answers for another doctor are ignored. */
  staffId: string | null;
  availability: AsyncState<AvailabilitySlot[]>;
  overrides: AsyncState<Override[]>;
  save: { change: HoursChange | null; status: AsyncStatus; error: string | null };
};
