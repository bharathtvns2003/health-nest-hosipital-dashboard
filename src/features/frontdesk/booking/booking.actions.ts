import { createAction, createAsyncActions } from "@/utils/store.utils";
import type {
  BookingMutation,
  ConsentRequest,
  IssueRequest,
  IssueResult,
  LookupRequest,
  OtpRequest,
  PhoneLookup,
  PhoneRecord,
  RegisterPatientRequest,
} from "./booking.types";

/** Succeeds with the request's key and time, so the answer can be remembered. */
export const lookupPhone = createAsyncActions<LookupRequest, { key: string; at: number; data: PhoneLookup }>(
  "frontdesk/booking/lookupPhone",
);

/** Shows a remembered answer instead of searching again. Payload: the cache key. */
export const showCachedLookup = createAction<string>("frontdesk/booking/showCachedLookup");

export const registerPatient = createAsyncActions<RegisterPatientRequest, PhoneRecord>("frontdesk/booking/registerPatient");

/** Sends the consent OTP to the patient's phone (Firebase). */
export const sendConsentOtp = createAsyncActions<OtpRequest, void>("frontdesk/booking/sendConsentOtp");

export const recordConsent = createAsyncActions<ConsentRequest, ConsentRequest>("frontdesk/booking/recordConsent");

export const issueToken = createAsyncActions<IssueRequest, IssueResult>("frontdesk/booking/issueToken");

/** A fresh dialog: no search, no results, no slip. */
export const resetBooking = createAction<void>("frontdesk/booking/reset");

/** Forgets one kind of change's failure (a new attempt is about to start). */
export const clearBookingMutation = createAction<BookingMutation>("frontdesk/booking/clearMutation");
