import { Suspense } from "react";
import { FacilityStaff } from "@/features/admin/facility-staff";

// Rendered only once the console's guard confirms a super admin in the browser, so there is
// no server-rendered content to validate for instant navigation.
export const instant = false;

// The facility id is runtime data (cacheComponents), so it is read inside Suspense.
export default function AdminFacilityStaffPage({ params }: PageProps<"/admin/facilities/[facilityId]">) {
  return (
    <Suspense>
      {params.then(({ facilityId }) => (
        <FacilityStaff facilityId={facilityId} />
      ))}
    </Suspense>
  );
}
