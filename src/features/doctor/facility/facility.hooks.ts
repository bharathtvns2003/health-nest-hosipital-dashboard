import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FACILITY_CONFIG } from "@/config/doctor/facility.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { useProfileReset } from "@/features/doctor/profile/profile.hooks";
import { useStoredSession } from "@/hooks/session.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { setStoredSession } from "@/utils/session.utils";
import { toErrorMessage } from "@/utils/store.utils";
import { fetchFacilities } from "./facility.actions";
import type { FacilityMembership, FacilityRow } from "./facility.types";
import { doctorMemberships, toFacilityRow } from "./facility.utils";

/**
 * Makes `membership` the acting facility: every later request sends its
 * X-Facility-Id, and the profile is reloaded for it.
 */
export function useEnterFacility() {
  const resetProfile = useProfileReset();
  return useCallback(
    (membership: FacilityMembership, multiFacility: boolean) => {
      setStoredSession({
        staffId: membership.staffId,
        facilityId: membership.facilityId,
        facilityName: membership.facilityName,
        multiFacility,
      });
      resetProfile();
    },
    [resetProfile],
  );
}

/** The facility picker page. */
export function useFacilityPicker() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const enter = useEnterFacility();
  const session = useStoredSession();
  const { data, status, error } = useAppSelector((state) => state.facility);
  const [openingId, setOpeningId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchFacilities.request());
  }, [dispatch]);

  const doctorAt = useMemo(() => doctorMemberships(data), [data]);
  const currentFacilityId = session?.facilityId ?? null;
  const rows = useMemo(
    () => doctorAt.map((m) => toFacilityRow(m, currentFacilityId)),
    [doctorAt, currentFacilityId],
  );

  return {
    isLoading: status === "idle" || status === "loading",
    isEmpty: status === "succeeded" && rows.length === 0,
    error: toErrorMessage(error, FACILITY_CONFIG.errors),
    rows,
    openingId,
    backHref: DOCTOR_ROUTES.signIn,
    onChoose: (row: FacilityRow) => {
      if (row.isSuspended) return;
      setOpeningId(row.facilityId);
      // A switch goes straight back to work; a fresh sign-in shows the welcome splash first.
      const next = currentFacilityId ? DOCTOR_ROUTES.dashboard : DOCTOR_ROUTES.welcome;
      enter(row, doctorAt.length > 1);
      router.replace(next);
    },
  };
}
