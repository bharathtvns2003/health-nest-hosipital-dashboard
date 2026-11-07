import type { VerifyRequest, VerifyResponse } from "@/features/doctor/sign-in/sign-in.types";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

// Mock of POST /auth/verify. Like the backend's dev mode, it accepts
// "dev:<phone>" as the Firebase token and the phone inside must match.
export async function POST(request: Request) {
  const body = await readJson<VerifyRequest>(request);
  if (!body?.phone || !/^\+[1-9]\d{7,14}$/.test(body.phone)) {
    return Response.json({ status: "error", error: "Request validation failed: phone: must be E.164 formatted" }, { status: 400 });
  }
  if (body.provider?.toLowerCase() !== "firebase") return fail(400, "INVALID_PROVIDER", "Provider must be firebase");
  if (!body.firebaseToken?.startsWith("dev:")) return fail(401, "TOKEN_INVALID", "Failed to verify the Firebase ID token");
  if (body.firebaseToken.slice(4) !== body.phone) return fail(409, "PHONE_MISMATCH", "The verified phone does not match");
  const data: VerifyResponse = {
    accessToken: `mock-access-${Date.now()}`,
    refreshToken: `mock-refresh-${Date.now()}`,
    isNewUser: false,
    user: { userId: "u1", phone: body.phone, fullName: "Dr. Riya Nair", role: "DOCTOR" },
  };
  return ok(data);
}
