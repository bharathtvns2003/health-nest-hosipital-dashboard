import { takeEvery, takeLatest } from "redux-saga/effects";
import { appointmentsApi } from "@/services/appointments.service";
import { patientsApi } from "@/services/doctor/patients.service";
import { createApiSaga, getErrorCode } from "@/utils/store.utils";
import { fetchAiSummary, fetchAppointment, probeMitra } from "./summary.actions";
import type { AiSummaryRequest, MitraProbe } from "./summary.types";

/** Asks for the summary only to learn whether it exists; it never fails, it reports readiness. */
async function probe({ patientId, appointmentId }: AiSummaryRequest): Promise<MitraProbe> {
  try {
    await patientsApi.aiSummary(patientId, appointmentId);
    return { appointmentId, readiness: "ready" };
  } catch (error) {
    const preparing = getErrorCode(error) === "SUMMARY_NOT_GENERATED";
    return { appointmentId, readiness: preparing ? "preparing" : "unavailable" };
  }
}

export function* summarySaga() {
  yield takeLatest(fetchAppointment.request.type, createApiSaga(fetchAppointment, appointmentsApi.get));
  yield takeLatest(
    fetchAiSummary.request.type,
    createApiSaga(fetchAiSummary, async ({ patientId, appointmentId }) => ({
      appointmentId,
      data: await patientsApi.aiSummary(patientId, appointmentId),
    })),
  );
  // takeEvery: one probe per listed visit, all in flight together.
  yield takeEvery(probeMitra.request.type, createApiSaga(probeMitra, probe));
}
