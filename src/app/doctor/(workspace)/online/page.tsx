import { OnlineConsults } from "@/features/doctor/online";

// Rendered only once SessionGuard confirms a signed-in doctor in the browser, so
// there is no server-rendered content to validate for instant navigation.
export const instant = false;

export default function DoctorOnlinePage() {
  return <OnlineConsults />;
}
