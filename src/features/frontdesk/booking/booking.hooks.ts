import { useEffect, useMemo, useRef } from "react";
import { BOOKING_CONFIG } from "@/config/frontdesk/booking.config";
import { useDepartments, useDeskDoctors, useForgetDeskDoctors } from "@/features/frontdesk/doctors/doctors.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useToday } from "@/hooks/time.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import {
  clearBookingMutation,
  issueToken,
  lookupPhone,
  recordConsent,
  registerPatient,
  resetBooking,
  sendConsentOtp,
  showCachedLookup,
} from "./booking.actions";
import type { BookingMutation, ConsentRequest, IssueRequest, OtpRequest, RegisterPatientRequest } from "./booking.types";
import { toLookupKey, toPatientOption, toPhoneLookupView, toSlipView } from "./booking.utils";

const { errors, lookupCacheMs } = BOOKING_CONFIG;

/** Everything the token dialog reads and calls; `date` is the day its doctor step shows. */
export function useTokenDialog(date: string) {
  const dispatch = useAppDispatch();
  const { lookup, cache, registered, mutations, issued, issuedCount } = useAppSelector((s) => s.frontdeskBooking);
  const today = useToday();
  const { departments } = useDepartments();
  const doctors = useDeskDoctors(date);
  const forgetDoctors = useForgetDeskDoctors();

  // Every open starts fresh (remembered searches stay).
  useEffect(() => {
    dispatch(resetBooking());
  }, [dispatch]);

  // A token changes every sitting's counts: the days on show reload (also once on open, so the
  // counts are fresh when the desk starts).
  useEffect(() => {
    if (issuedCount > 0) forgetDoctors();
  }, [issuedCount, forgetDoctors]);

  // The token to issue again once the consent it was refused for is recorded.
  const retry = useRef<IssueRequest | null>(null);
  const consentStatus = mutations.consent.status;
  useEffect(() => {
    if (consentStatus !== "succeeded" || !retry.current) return;
    dispatch(issueToken.request(retry.current));
    retry.current = null;
  }, [consentStatus, dispatch]);

  const lookupView = useMemo(() => toPhoneLookupView(lookup), [lookup]);
  const registeredOption = useMemo(
    () => (registered && lookupView.phone ? toPatientOption(registered, lookupView.phone) : null),
    [registered, lookupView.phone],
  );
  const isBusy = (kind: BookingMutation) => mutations[kind].status === "loading";
  const errorOf = (...kinds: BookingMutation[]) => {
    const kind = kinds.find((k) => mutations[k].status === "failed");
    return kind ? toErrorMessage(mutations[kind].error, errors) : null;
  };
  const issueError = mutations.issue.status === "failed" ? mutations.issue.error : null;
  const issuedDoctor = issued ? (doctors.view.doctors.find((d) => d.staffId === issued.visit.doctor.staffId) ?? null) : null;

  return {
    today,
    departments,
    doctors: doctors.view,
    onReloadDoctors: doctors.reload,
    lookup: lookupView,
    onLookup: (phone: string) => {
      const key = toLookupKey(phone);
      const at = Date.now();
      const hit = cache[key];
      if (hit && at - hit.at < lookupCacheMs) dispatch(showCachedLookup(key));
      else dispatch(lookupPhone.request({ phone: phone.trim(), key, at }));
    },
    register: { isSaving: isBusy("register"), error: errorOf("register") },
    registered: registeredOption,
    onRegister: (request: RegisterPatientRequest) => dispatch(registerPatient.request(request)),
    issue: {
      isSaving: isBusy("issue"),
      error: issueError === "CONSENT_REQUIRED" ? null : errorOf("issue"),
      /** The patient already has a token in that sitting: offer to open it. */
      isExisting: issueError === "VISIT_EXISTS",
    },
    onIssue: (request: IssueRequest) => dispatch(issueToken.request(request)),
    consent: {
      isNeeded: issueError === "CONSENT_REQUIRED",
      isSendingOtp: isBusy("otp"),
      isOtpSent: mutations.otp.status === "succeeded",
      isSaving: isBusy("consent"),
      error: errorOf("otp", "consent"),
    },
    onSendOtp: (request: OtpRequest) => {
      dispatch(clearBookingMutation("consent"));
      dispatch(sendConsentOtp.request(request));
    },
    onRecordConsent: (request: ConsentRequest, issue: IssueRequest) => {
      retry.current = issue;
      dispatch(recordConsent.request(request));
    },
    slip: issued && today ? toSlipView(issued, issuedDoctor, today) : null,
  };
}

/** Counts tokens issued (by any dialog), so a page showing the queue can reload after one. */
export function useIssuedCount(): number {
  return useAppSelector((s) => s.frontdeskBooking.issuedCount);
}
