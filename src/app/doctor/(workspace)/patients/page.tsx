import { Suspense } from "react";
import { Patients } from "@/features/doctor/patients";

// Rendered only once SessionGuard confirms a signed-in doctor in the browser, so
// there is no server-rendered content to validate for instant navigation.
export const instant = false;

// The query (?q=) is runtime data, so the search reads it inside Suspense.
export default function DoctorPatientsPage() {
  return (
    <Suspense>
      <Patients />
    </Suspense>
  );
}
