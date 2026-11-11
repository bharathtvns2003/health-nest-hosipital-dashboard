import { Appointments } from "@/features/frontdesk/appointments";

// Rendered only once SessionGuard confirms a front desk session in the browser, so
// there is no server-rendered content to validate for instant navigation.
export const instant = false;

export default function FrontdeskAppointmentsPage() {
  return <Appointments />;
}
