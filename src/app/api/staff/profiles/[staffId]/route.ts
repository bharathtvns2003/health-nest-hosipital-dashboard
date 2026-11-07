import type { ProfileUpdate } from "@/features/doctor/profile/profile.types";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

// Mock of PATCH /api/staff/profiles/{staffId}: any subset of the profile.
export async function PATCH(request: Request, { params }: RouteContext<"/api/staff/profiles/[staffId]">) {
  const { staffId } = await params;
  const profile = db().profiles[staffId];
  const body = await readJson<ProfileUpdate>(request);
  if (!profile || !body) return fail(403, "ACCESS_DENIED", "You do not have access to this profile");
  if (body.fullName !== undefined && !body.fullName.trim()) {
    return Response.json({ status: "error", error: "fullName: must not be blank" }, { status: 400 });
  }
  if (body.vitalsTemplate) {
    try {
      if (!Array.isArray(JSON.parse(body.vitalsTemplate))) throw new Error("not an array");
    } catch {
      return fail(400, "INVALID_VITALS_TEMPLATE", "vitalsTemplate must be a JSON array");
    }
  }
  // The signature is stored but never returned (contract §4).
  const rest = Object.fromEntries(Object.entries(body).filter(([key]) => key !== "digitalSignature"));
  db().profiles[staffId] = { ...profile, ...rest };
  return ok(db().profiles[staffId]);
}
