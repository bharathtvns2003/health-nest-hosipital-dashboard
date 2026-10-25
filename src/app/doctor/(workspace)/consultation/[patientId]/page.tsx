import { Suspense } from "react";
import { Consultation } from "@/features/doctor/consultation";

// The patient id is runtime data (cacheComponents), so it is read inside Suspense.
export default function DoctorConsultationPage({
  params,
}: PageProps<"/doctor/consultation/[patientId]">) {
  return (
    <Suspense>
      {params.then(({ patientId }) => (
        <Consultation patientId={patientId} />
      ))}
    </Suspense>
  );
}
