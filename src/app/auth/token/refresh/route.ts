import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

// Mock of POST /auth/token/refresh: rotates the pair.
export async function POST(request: Request) {
  const body = await readJson<{ refreshToken?: string }>(request);
  if (!body?.refreshToken) return fail(401, "TOKEN_INVALID", "Unknown refresh token");
  return ok({ accessToken: `mock-access-${Date.now()}`, refreshToken: `mock-refresh-${Date.now()}`, expiresIn: 900 });
}
