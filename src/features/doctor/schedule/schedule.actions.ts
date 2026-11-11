import { createAction, createAsyncActions } from "@/utils/store.utils";
import type { Block, BlockRequest, DaySchedule } from "./schedule.types";
import type { AvailabilitySlot, Override, OverrideRequest } from "@/utils/hours.utils";

export const fetchDay = createAsyncActions<string, DaySchedule>("doctor/schedule/fetchDay");
export const blockSlots = createAsyncActions<BlockRequest, Block>("doctor/schedule/blockSlots");
/** Every block in one displayed range, removed together. */
export const unblockSlots = createAsyncActions<string[], string[]>("doctor/schedule/unblockSlots");
export const fetchAvailability = createAsyncActions<string, AvailabilitySlot[]>("doctor/schedule/fetchAvailability");
export const saveAvailability = createAsyncActions<{ staffId: string; slots: AvailabilitySlot[] }, AvailabilitySlot[]>(
  "doctor/schedule/saveAvailability",
);
export const fetchOverrides = createAsyncActions<{ staffId: string; from: string; to: string }, Override[]>(
  "doctor/schedule/fetchOverrides",
);
export const createOverride = createAsyncActions<{ staffId: string; body: OverrideRequest }, Override>(
  "doctor/schedule/createOverride",
);
export const deleteOverride = createAsyncActions<string, string>("doctor/schedule/deleteOverride");
/** The success toast was shown; forget the last change. */
export const dismissChange = createAction("doctor/schedule/dismissChange");
