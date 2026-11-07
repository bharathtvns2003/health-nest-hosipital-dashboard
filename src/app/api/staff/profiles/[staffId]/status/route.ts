import { PRESENCE_STATUSES } from "@/config/doctor/profile.config";
import type { PresenceStatus } from "@/features/doctor/profile/profile.types";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail } from "@/app/api/doctor/_mocks/http";

// Mock of PATCH /api/staff/profiles/{staffId}/status?status=: the presence indicator.
export async function PATCH(request: Request, { params }: RouteContext<"/api/staff/profiles/[staffId]/status">) {
  const { staffId } = await params;
  const status = new URL(request.url).searchParams.get("status") as PresenceStatus | null;
  const profile = db().profiles[staffId];
  if (!profile) return fail(404, "STAFF_PROFILE_NOT_FOUND", "Staff profile not found");
  if (!status || !PRESENCE_STATUSES.includes(status)) {
    return Response.json({ status: "error", error: "The request payload is malformed" }, { status: 400 });
  }
  profile.currentStatus = status;
  return Response.json({ status: "success", message: "Status updated" });
}
