import { Suspense } from "react";
import { Summary } from "@/features/doctor/summary";

// Rendered only once SessionGuard confirms a signed-in doctor in the browser, so
// there is no server-rendered content to validate for instant navigation.
export const instant = false;

// The appointment id is runtime data (cacheComponents), so it is read inside Suspense.
export default function DoctorSummaryPage({ params }: PageProps<"/doctor/summary/[appointmentId]">) {
  return (
    <Suspense>
      {params.then(({ appointmentId }) => (
        <Summary appointmentId={appointmentId} />
      ))}
    </Suspense>
  );
}
