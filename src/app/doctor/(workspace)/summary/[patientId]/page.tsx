import { Suspense } from "react";
import { Summary } from "@/features/doctor/summary";

// The patient id is runtime data (cacheComponents), so it is read inside Suspense.
export default function DoctorSummaryPage({ params }: PageProps<"/doctor/summary/[patientId]">) {
  return (
    <Suspense>
      {params.then(({ patientId }) => (
        <Summary patientId={patientId} />
      ))}
    </Suspense>
  );
}
