import { Suspense } from "react";
import { PatientRecord } from "@/features/doctor/patient-record";

// Rendered only once SessionGuard confirms a signed-in doctor in the browser, so
// there is no server-rendered content to validate for instant navigation.
export const instant = false;

// The patient id is runtime data (cacheComponents), so it is read inside Suspense.
export default function DoctorPatientRecordPage({ params }: PageProps<"/doctor/patients/[patientId]">) {
  return (
    <Suspense>
      {params.then(({ patientId }) => (
        <PatientRecord patientId={patientId} />
      ))}
    </Suspense>
  );
}
