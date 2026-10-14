// Base URL for every API request made by the sagas. Defaults to this app's
// own /api routes. NEXT_PUBLIC_ vars are inlined at build time.
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";
