import type { DoctorProfile, ProfileUpdate } from "@/features/doctor/profile/profile.logic";

// The signed-in doctor, for local development. Sign-in replaces name,
// specialty and phone; the rest stays. Kept on globalThis so every route
// handler sees the same value. Lost when the dev server restarts.
const DEFAULT_PROFILE: DoctorProfile = {
  name: "Dr. R. Nair",
  specialty: "Cardiology",
  registrationNo: "KMC/12345",
  facility: "Manipal Hospital",
};

const store = globalThis as typeof globalThis & { __doctorMockProfile?: DoctorProfile };

export function getProfile(): DoctorProfile {
  return store.__doctorMockProfile ?? DEFAULT_PROFILE;
}

export function updateProfile(update: ProfileUpdate): DoctorProfile {
  store.__doctorMockProfile = { ...getProfile(), ...update };
  return store.__doctorMockProfile;
}
