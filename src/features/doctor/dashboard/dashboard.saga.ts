import { takeLatest } from "redux-saga/effects";
import { appointmentsApi } from "@/services/appointments.service";
import { consultationsApi } from "@/services/doctor/consultations.service";
import { dashboardApi } from "@/services/doctor/dashboard.service";
import { getStoredSession, rememberConsultation } from "@/utils/session.utils";
import { createApiSaga } from "@/utils/store.utils";
import {
  cancelVisit,
  fetchQueue,
  fetchStats,
  fetchWeek,
  startVisit,
} from "./dashboard.actions";
import type { StartedConsultation } from "./dashboard.types";

/** Starts the consultation and keeps its id: the queue never returns it. */
async function startAndRemember(appointmentId: string): Promise<StartedConsultation> {
  const started = await consultationsApi.start(appointmentId);
  // The queue never returns this id; keep it so the visit can be resumed later.
  const staffId = getStoredSession()?.staffId;
  if (staffId) rememberConsultation(staffId, appointmentId, started.consultationId);
  return started;
}

export function* dashboardSaga() {
  yield takeLatest(fetchStats.request.type, createApiSaga(fetchStats, dashboardApi.stats));
  yield takeLatest(fetchQueue.request.type, createApiSaga(fetchQueue, dashboardApi.queue));
  yield takeLatest(fetchWeek.request.type, createApiSaga(fetchWeek, dashboardApi.weekChart));
  yield takeLatest(startVisit.request.type, createApiSaga(startVisit, startAndRemember));
  yield takeLatest(
    cancelVisit.request.type,
    createApiSaga(cancelVisit, async (appointmentId) => {
      await appointmentsApi.cancel(appointmentId);
      return appointmentId;
    }),
  );
}
