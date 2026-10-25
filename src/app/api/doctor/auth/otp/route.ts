// Mock OTP sender: accepts any 10-digit Indian mobile number and pretends to
// text a code. Replace with the real backend by setting NEXT_PUBLIC_API_BASE_URL.
export async function POST(request: Request) {
  const { phone } = (await request.json()) as { phone?: string };
  if (!/^\d{10}$/.test(phone ?? "")) {
    return Response.json({ error: "phone must be 10 digits" }, { status: 400 });
  }
  return Response.json({ sentTo: phone });
}
