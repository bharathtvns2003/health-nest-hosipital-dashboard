import { createAsyncState, createReducer, toPollRequest, toPollSuccess } from "@/utils/store.utils";
import {
  actOnVisit,
  changeHistorySharing,
  clearMutation,
  clearNotice,
  fetchOrderedTests,
  fetchSummary,
  fetchVisits,
  fetchVisitVitals,
  fetchVitalsTemplate,
  recordPayment,
  saveVitals,
  sendHistoryOtp,
  uploadPapers,
} from "./appointments.actions";
import type { AppointmentsState, MutationKind, MutationState, Notice, SavedForm, Visit } from "./appointments.types";

const idle: MutationState = { visitId: null, status: "idle", error: null };

const initialState: AppointmentsState = {
  visits: createAsyncState([]),
  summary: createAsyncState(null),
  orderedTests: { visitId: null, ...createAsyncState([]) },
  vitalsTemplates: {},
  visitVitals: { visitId: null, ...createAsyncState([]) },
  mutations: { visitAction: idle, payment: idle, vitals: idle, upload: idle, historyOtp: idle, history: idle },
  saved: { payment: 0, vitals: 0, history: 0, upload: 0 },
  notice: null,
};

const withMutation = (s: AppointmentsState, kind: MutationKind, next: Partial<MutationState>): AppointmentsState => ({
  ...s,
  mutations: { ...s.mutations, [kind]: { ...s.mutations[kind], ...next } },
});

const started = (kind: MutationKind, visitId: string) => (s: AppointmentsState) =>
  withMutation(s, kind, { visitId, status: "loading", error: null });

const failed = (kind: MutationKind) => (s: AppointmentsState, error: string) => withMutation(s, kind, { status: "failed", error });

/** A change went through: its toast, and (for a form) one more save, which resets that form only. */
const succeeded = (s: AppointmentsState, kind: MutationKind, notice: Notice | null, form?: SavedForm): AppointmentsState => ({
  ...withMutation(s, kind, { status: "succeeded", error: null }),
  notice: notice ?? s.notice,
  saved: form ? { ...s.saved, [form]: s.saved[form] + 1 } : s.saved,
});

/** A changed visit replaces the old one in the queue. */
const withVisit = (s: AppointmentsState, visit: Visit): AppointmentsState => ({
  ...s,
  visits: { ...s.visits, data: s.visits.data.map((v) => (v.visitId === visit.visitId ? visit : v)) },
});

export const appointmentsReducer = createReducer(initialState, (on) => [
  // The queue and the counts are polled: a poll only touches state when the data really changed.
  on(fetchVisits.request, (s) => ({ ...s, visits: toPollRequest(s.visits) })),
  on(fetchVisits.success, (s, data) => ({ ...s, visits: toPollSuccess(s.visits, data) })),
  on(fetchVisits.failure, (s, error) => ({ ...s, visits: { ...s.visits, status: "failed", error } })),
  on(fetchSummary.request, (s) => ({ ...s, summary: toPollRequest(s.summary) })),
  on(fetchSummary.success, (s, data) => ({ ...s, summary: toPollSuccess(s.summary, data) })),
  on(fetchSummary.failure, (s, error) => ({ ...s, summary: { ...s.summary, status: "failed", error } })),

  on(actOnVisit.request, (s, { visitId }) => started("visitAction", visitId)(s)),
  on(actOnVisit.success, (s, { action, visit }) => withVisit(succeeded(s, "visitAction", { kind: "visitAction", action, visit }), visit)),
  on(actOnVisit.failure, failed("visitAction")),

  on(recordPayment.request, (s, { visitId }) => started("payment", visitId)(s)),
  on(recordPayment.success, (s, visit) =>
    withVisit(succeeded(s, "payment", { kind: "payment", name: visit.patient.fullName, visitId: visit.visitId }, "payment"), visit),
  ),
  on(recordPayment.failure, failed("payment")),

  on(saveVitals.request, (s, { appointmentId }) => started("vitals", appointmentId)(s)),
  on(saveVitals.success, (s, { patientName, appointmentId }) =>
    succeeded(s, "vitals", { kind: "vitals", name: patientName, visitId: appointmentId }, "vitals"),
  ),
  on(saveVitals.failure, failed("vitals")),

  on(uploadPapers.request, (s, { visitId }) => started("upload", visitId)(s)),
  on(uploadPapers.success, (s, { visitId }) => {
    const name = s.visits.data.find((v) => v.visitId === visitId)?.patient.fullName ?? "";
    return succeeded(s, "upload", { kind: "upload", name, visitId }, "upload");
  }),
  on(uploadPapers.failure, failed("upload")),

  on(sendHistoryOtp.request, (s, { visitId }) => started("historyOtp", visitId)(s)),
  on(sendHistoryOtp.success, (s) => succeeded(s, "historyOtp", null)),
  on(sendHistoryOtp.failure, failed("historyOtp")),
  on(changeHistorySharing.request, (s, { visitId }) => started("history", visitId)(s)),
  on(changeHistorySharing.success, (s, { name, visitId }) => ({
    ...succeeded(s, "history", { kind: "history", name, visitId }, "history"),
    mutations: { ...s.mutations, history: { visitId, status: "succeeded", error: null }, historyOtp: idle },
  })),
  on(changeHistorySharing.failure, failed("history")),

  on(fetchOrderedTests.request, (s, visitId) => ({
    ...s,
    orderedTests: { visitId, data: s.orderedTests.visitId === visitId ? s.orderedTests.data : [], status: "loading", error: null },
  })),
  on(fetchOrderedTests.success, (s, data) => ({ ...s, orderedTests: { ...s.orderedTests, data, status: "succeeded", error: null } })),
  on(fetchOrderedTests.failure, (s, error) => ({ ...s, orderedTests: { ...s.orderedTests, status: "failed", error } })),

  on(fetchVitalsTemplate.success, (s, { staffId, vitalsTemplate }) => ({
    ...s,
    vitalsTemplates: { ...s.vitalsTemplates, [staffId]: vitalsTemplate },
  })),
  on(fetchVisitVitals.request, (s, visitId) => ({
    ...s,
    visitVitals: { visitId, data: s.visitVitals.visitId === visitId ? s.visitVitals.data : [], status: "loading", error: null },
  })),
  on(fetchVisitVitals.success, (s, data) => ({ ...s, visitVitals: { ...s.visitVitals, data, status: "succeeded", error: null } })),
  on(fetchVisitVitals.failure, (s, error) => ({ ...s, visitVitals: { ...s.visitVitals, status: "failed", error } })),

  on(clearNotice, (s) => ({ ...s, notice: null })),
  on(clearMutation, (s, kind) => withMutation(s, kind, idle)),
]);
