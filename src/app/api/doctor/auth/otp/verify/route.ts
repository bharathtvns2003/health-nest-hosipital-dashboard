// Mock OTP check: any 6-digit code is accepted. Replace with the real backend
// by setting NEXT_PUBLIC_API_BASE_URL.
export async function POST(request: Request) {
  const { phone, code } = (await request.json()) as { phone?: string; code?: string };
  if (!/^\d{10}$/.test(phone ?? "") || !/^\d{6}$/.test(code ?? "")) {
    return Response.json({ error: "invalid code" }, { status: 400 });
  }
  return Response.json({ verified: true });
}
