import { Analytics } from "@/features/doctor/analytics";

// Rendered only once SessionGuard confirms a signed-in doctor in the browser, so
// there is no server-rendered content to validate for instant navigation.
export const instant = false;

export default function DoctorAnalyticsPage() {
  return <Analytics />;
}
