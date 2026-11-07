import { createAsyncState, createReducer } from "@/utils/store.utils";
import { fetchAiSummary, fetchAppointment, probeMitra } from "./summary.actions";
import type { MitraReadiness } from "@/features/doctor/dashboard/dashboard.types";
import type { SummaryState } from "./summary.types";

const initialState: SummaryState = {
  appointmentId: null,
  appointment: createAsyncState(null),
  mitra: createAsyncState(null),
  readiness: {},
};

/** The state with one visit's readiness set, or the same state when it hasn't changed. */
function withReadiness(s: SummaryState, appointmentId: string, readiness: MitraReadiness): SummaryState {
  return s.readiness[appointmentId] === readiness ? s : { ...s, readiness: { ...s.readiness, [appointmentId]: readiness } };
}

export const summaryReducer = createReducer(initialState, (on) => [
  // A different visit starts from empty, so nothing from the previous one shows while loading.
  on(fetchAppointment.request, (s, appointmentId) =>
    s.appointmentId === appointmentId
      ? { ...s, appointment: { ...s.appointment, status: "loading", error: null } }
      : {
          ...initialState,
          readiness: s.readiness,
          appointmentId,
          appointment: { data: null, status: "loading", error: null },
        },
  ),
  on(fetchAppointment.success, (s, data) =>
    data.appointmentId === s.appointmentId ? { ...s, appointment: { data, status: "succeeded", error: null } } : s,
  ),
  on(fetchAppointment.failure, (s, error) => ({ ...s, appointment: { ...s.appointment, status: "failed", error } })),
  on(fetchAiSummary.request, (s) => ({ ...s, mitra: { ...s.mitra, status: "loading" } })),
  on(fetchAiSummary.success, (s, { appointmentId, data }) => {
    const ready = withReadiness(s, appointmentId, "ready");
    return appointmentId === s.appointmentId ? { ...ready, mitra: { data, status: "succeeded", error: null } } : ready;
  }),
  on(fetchAiSummary.failure, (s, error) => ({ ...s, mitra: { ...s.mitra, status: "failed", error } })),
  on(probeMitra.success, (s, { appointmentId, readiness }) => withReadiness(s, appointmentId, readiness)),
]);
