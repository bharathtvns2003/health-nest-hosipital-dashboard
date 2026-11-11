import { Admins } from "@/features/admin/admins";

// Rendered only once the console's guard confirms a super admin in the browser, so there is
// no server-rendered content to validate for instant navigation.
export const instant = false;

export default function AdminAdminsPage() {
  return <Admins />;
}
