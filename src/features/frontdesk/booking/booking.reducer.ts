import { createAsyncState, createReducer } from "@/utils/store.utils";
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
import type { BookingMutation, BookingState } from "./booking.types";

const idle = { status: "idle", error: null } as const;

const initialState: BookingState = {
  lookup: createAsyncState(null),
  cache: {},
  registered: null,
  mutations: { register: idle, otp: idle, consent: idle, issue: idle },
  issued: null,
  issuedCount: 0,
};

const set = (s: BookingState, kind: BookingMutation, next: BookingState["mutations"][BookingMutation]): BookingState => ({
  ...s,
  mutations: { ...s.mutations, [kind]: next },
});
const started = (kind: BookingMutation) => (s: BookingState) => set(s, kind, { status: "loading", error: null });
const failed = (kind: BookingMutation) => (s: BookingState, error: string) => set(s, kind, { status: "failed", error });
const succeeded = (s: BookingState, kind: BookingMutation) => set(s, kind, { status: "succeeded", error: null });

export const bookingReducer = createReducer(initialState, (on) => [
  on(lookupPhone.request, (s) => ({ ...s, lookup: { data: null, status: "loading", error: null } })),
  on(lookupPhone.success, (s, { key, at, data }) => ({
    ...s,
    lookup: { data, status: "succeeded", error: null },
    cache: { ...s.cache, [key]: { at, data } },
  })),
  on(lookupPhone.failure, (s, error) => ({ ...s, lookup: { data: null, status: "failed", error } })),
  on(showCachedLookup, (s, key) => {
    const hit = s.cache[key];
    return hit ? { ...s, lookup: { data: hit.data, status: "succeeded", error: null } } : s;
  }),

  on(registerPatient.request, started("register")),
  // The new record joins the phone's list, here and in the remembered answer (a 200 returns one already there).
  on(registerPatient.success, (s, record) => {
    const lookup = s.lookup.data;
    if (!lookup) return { ...succeeded(s, "register"), registered: record };
    const records = lookup.records.some((r) => r.patientId === record.patientId) ? lookup.records : [...lookup.records, record];
    const data = { ...lookup, accountExists: true, records };
    const cache = Object.fromEntries(
      Object.entries(s.cache).map(([key, hit]) => [key, hit.data.phone === lookup.phone ? { ...hit, data } : hit]),
    );
    return { ...succeeded(s, "register"), registered: record, lookup: { ...s.lookup, data }, cache };
  }),
  on(registerPatient.failure, failed("register")),

  on(sendConsentOtp.request, started("otp")),
  on(sendConsentOtp.success, (s) => succeeded(s, "otp")),
  on(sendConsentOtp.failure, failed("otp")),
  on(recordConsent.request, started("consent")),
  // Consent is in: the refused token is retried by the dialog, so its failure goes.
  on(recordConsent.success, (s) => ({ ...succeeded(s, "consent"), mutations: { ...s.mutations, consent: { status: "succeeded", error: null }, issue: idle, otp: idle } })),
  on(recordConsent.failure, failed("consent")),

  on(issueToken.request, started("issue")),
  on(issueToken.success, (s, issued) => ({ ...succeeded(s, "issue"), issued, issuedCount: s.issuedCount + 1 })),
  on(issueToken.failure, failed("issue")),

  // A fresh dialog keeps the remembered searches; everything else starts over.
  on(resetBooking, (s) => ({ ...initialState, cache: s.cache, issuedCount: s.issuedCount })),
  on(clearBookingMutation, (s, kind) => set(s, kind, idle)),
]);
