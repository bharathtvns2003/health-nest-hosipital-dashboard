import { SIGN_IN_CONFIG } from "@/config/doctor/sign-in.config";
import type { FacilityMembership } from "@/features/doctor/facility/facility.types";
import { doctorMemberships } from "@/features/doctor/facility/facility.utils";
import type { SignInOutcome } from "./sign-in.types";

/** Keeps the digits only, up to `max`. */
export function toDigits(value: string, max: number): string {
  return value.replace(/\D/g, "").slice(0, max);
}

export function isValidPhone(phone: string): boolean {
  return phone.length === SIGN_IN_CONFIG.phoneDigits;
}

export function toE164(digits: string): string {
  return `${SIGN_IN_CONFIG.countryCode}${digits}`;
}

/** What to do once the account's facilities are known. */
export function toOutcome(facilities: FacilityMembership[]): SignInOutcome {
  const doctorAt = doctorMemberships(facilities);
  const active = doctorAt.filter((m) => m.facilityStatus === "ACTIVE");
  if (doctorAt.length === 0) return { kind: "notEnrolled" };
  if (active.length === 0) return { kind: "suspended" };
  if (doctorAt.length === 1) return { kind: "single", membership: active[0] };
  return { kind: "choose" };
}
