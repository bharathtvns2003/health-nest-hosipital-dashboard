import { createAsyncActions } from "@/utils/store.utils";
import type { AiSummary, AiSummaryRequest, Appointment, ForAppointment, MitraProbe } from "./summary.types";

export const fetchAppointment = createAsyncActions<string, Appointment>("doctor/summary/fetchAppointment");

export const fetchAiSummary = createAsyncActions<AiSummaryRequest, ForAppointment<AiSummary>>(
  "doctor/summary/fetchAiSummary",
);

/** Asks whether a visit's summary exists yet, without keeping it. */
export const probeMitra = createAsyncActions<AiSummaryRequest, MitraProbe>("doctor/summary/probeMitra");
