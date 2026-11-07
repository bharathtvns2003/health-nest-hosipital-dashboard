import { ok } from "@/app/api/doctor/_mocks/http";

// Mock of POST /auth/logout.
export function POST() {
  return ok({ success: true });
}
