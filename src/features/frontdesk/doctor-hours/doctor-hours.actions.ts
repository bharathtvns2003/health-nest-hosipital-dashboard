import { createAction, createAsyncActions } from "@/utils/store.utils";
import type { AvailabilitySlot, Override } from "@/utils/hours.utils";
import type { CreateOverrideRequest, OverridesRequest, SaveWeekRequest } from "./doctor-hours.types";

/** Payload: the doctor's staff id. */
export const fetchWeek = createAsyncActions<string, AvailabilitySlot[]>("frontdesk/doctorHours/fetchWeek");

export const saveWeek = createAsyncActions<SaveWeekRequest, AvailabilitySlot[]>("frontdesk/doctorHours/saveWeek");

export const fetchDateChanges = createAsyncActions<OverridesRequest, Override[]>("frontdesk/doctorHours/fetchDateChanges");

export const createDateChange = createAsyncActions<CreateOverrideRequest, Override>("frontdesk/doctorHours/createDateChange");

/** Payload: the override id; succeeds with it so the list can drop it. */
export const deleteDateChange = createAsyncActions<string, string>("frontdesk/doctorHours/deleteDateChange");

/** Hides the last save's toast. */
export const dismissHoursChange = createAction<void>("frontdesk/doctorHours/dismissChange");
