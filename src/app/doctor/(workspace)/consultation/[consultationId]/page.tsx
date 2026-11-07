import { Suspense } from "react";
import { Consultation } from "@/features/doctor/consultation";

// Rendered only once SessionGuard confirms a signed-in doctor in the browser, so
// there is no server-rendered content to validate for instant navigation.
export const instant = false;

// The consultation id is runtime data (cacheComponents), so it is read inside Suspense.
export default function DoctorConsultationPage({ params }: PageProps<"/doctor/consultation/[consultationId]">) {
  return (
    <Suspense>
      {params.then(({ consultationId }) => (
        <Consultation consultationId={consultationId} />
      ))}
    </Suspense>
  );
}
