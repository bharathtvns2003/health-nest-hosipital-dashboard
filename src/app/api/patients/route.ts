// Mock data for local development. Replace with the real backend by setting
// NEXT_PUBLIC_API_BASE_URL.
export function GET() {
  return Response.json([
    { id: "p-001", name: "Sample Patient A", ward: "ICU", heartRate: 82 },
    { id: "p-002", name: "Sample Patient B", ward: "Cardiology", heartRate: 74 },
    { id: "p-003", name: "Sample Patient C", ward: "General", heartRate: 91 },
  ]);
}
