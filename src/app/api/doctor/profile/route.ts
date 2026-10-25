import type { ProfileUpdate } from "@/features/doctor/profile/profile.logic";
import { getProfile, updateProfile } from "../_mocks/profile";

// Mock of the signed-in doctor's profile. Replace with the real backend by
// setting NEXT_PUBLIC_API_BASE_URL.
export function GET() {
  return Response.json(getProfile());
}

export async function PUT(request: Request) {
  const { name, specialty, phone } = (await request.json()) as ProfileUpdate;
  if (!name?.trim() || !specialty) {
    return Response.json({ error: "name and specialty are required" }, { status: 400 });
  }
  return Response.json(updateProfile({ name: name.trim(), specialty, phone }));
}
