import { takeLatest } from "redux-saga/effects";
import { deskPatientsApi } from "@/services/frontdesk/patients.service";
import { deskVisitsApi } from "@/services/frontdesk/visits.service";
import { confirmPhoneOtp, sendPhoneOtp } from "@/utils/phone-auth.utils";
import { createApiSaga } from "@/utils/store.utils";
import { issueToken, lookupPhone, recordConsent, registerPatient, sendConsentOtp } from "./booking.actions";
import type { ConsentRequest, IssueRequest, IssueResult, LookupRequest } from "./booking.types";

async function lookup({ phone, key, at }: LookupRequest) {
  return { key, at, data: await deskPatientsApi.lookup(phone) };
}

/** The health data policy a token needs (contract §7.1). By OTP, the code becomes a Firebase token first. */
async function grantConsent(request: ConsentRequest): Promise<ConsentRequest> {
  const base = { type: "HEALTH_DATA_POLICY", action: "GRANTED" } as const;
  const body =
    request.method === "DESK_OTP"
      ? { ...base, method: request.method, firebaseToken: await confirmPhoneOtp(request.phone, request.code) }
      : { ...base, method: request.method, reason: request.reason };
  await deskPatientsApi.recordConsent(request.patientId, body);
  return request;
}

/**
 * The token; when moving a patient, the old visit is cancelled only once the new token exists,
 * so a failure never leaves them with neither. A failed cancel is reported on the slip.
 */
async function issue(request: IssueRequest): Promise<IssueResult> {
  const { patientId, doctorId, date, sittingStart, walkIn, chiefComplaint, replacesVisitId } = request;
  const visit = await deskVisitsApi.issue({ patientId, doctorId, date, sittingStart, walkIn, chiefComplaint });
  if (!replacesVisitId) return { visit, replacedVisitId: null, moveFailed: false };
  try {
    await deskVisitsApi.act(replacesVisitId, "cancel");
    return { visit, replacedVisitId: replacesVisitId, moveFailed: false };
  } catch {
    return { visit, replacedVisitId: replacesVisitId, moveFailed: true };
  }
}

export function* bookingSaga() {
  yield takeLatest(lookupPhone.request.type, createApiSaga(lookupPhone, lookup));
  yield takeLatest(registerPatient.request.type, createApiSaga(registerPatient, deskPatientsApi.register));
  yield takeLatest(
    sendConsentOtp.request.type,
    createApiSaga(sendConsentOtp, ({ phone, recaptchaContainerId }) => sendPhoneOtp(phone, recaptchaContainerId)),
  );
  yield takeLatest(recordConsent.request.type, createApiSaga(recordConsent, grantConsent));
  yield takeLatest(issueToken.request.type, createApiSaga(issueToken, issue));
}
