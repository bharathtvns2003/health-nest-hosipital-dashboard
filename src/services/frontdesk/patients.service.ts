// Finding and registering patients by phone, and recording consent at the desk (contract §6–7).
import { DESK_PATHS, DESK_PATIENT_PATHS } from "@/config/frontdesk/endpoints.config";
import type {
  ConsentBody,
  ConsentRecord,
  PhoneLookup,
  PhoneRecord,
  RegisterPatientRequest,
} from "@/features/frontdesk/booking/booking.types";
import { apiClient } from "@/utils/api.utils";
import { deskPath, withId } from "./desk.client";

export const deskPatientsApi = {
  /** The records on one phone number; there is no search by part of a number or by name. */
  lookup: (phone: string) => apiClient.get<PhoneLookup>(deskPath(DESK_PATHS.patients), { phone }),
  /** 201 when created; 200 with the existing record when the same person is already on the phone. */
  register: (body: RegisterPatientRequest) => apiClient.post<PhoneRecord>(deskPath(DESK_PATHS.patients), body),
  /**
   * 201: stored on the phone's account, so it covers every record on that phone. A 401 here is
   * the patient's OTP (TOKEN_INVALID / TOKEN_EXPIRED), not the desk's session (contract §7.1).
   */
  recordConsent: (patientId: string, body: ConsentBody) =>
    apiClient.post<ConsentRecord>(withId(deskPath(DESK_PATHS.patients), patientId, DESK_PATIENT_PATHS.consents), body, {
      ownUnauthorized: true,
    }),
};
