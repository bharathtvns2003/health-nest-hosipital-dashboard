import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { WELCOME_CONFIG } from "@/config/doctor/welcome.config";
import { useDoctorProfile } from "@/features/doctor/profile/profile.hooks";
import { toSubtitle } from "./welcome.utils";

/** Greets the signed-in doctor, then replaces itself with the dashboard. */
export function useWelcome() {
  const router = useRouter();
  const { profile } = useDoctorProfile();

  useEffect(() => {
    const timer = window.setTimeout(
      () => router.replace(DOCTOR_ROUTES.dashboard),
      WELCOME_CONFIG.redirectAfterMs,
    );
    return () => window.clearTimeout(timer);
  }, [router]);

  return {
    name: profile?.fullName ?? WELCOME_CONFIG.labels.fallbackName,
    subtitle: toSubtitle(profile),
  };
}
