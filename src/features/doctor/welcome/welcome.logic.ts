import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { WELCOME_CONFIG } from "@/config/doctor/welcome.config";
import { type DoctorProfile, useDoctorProfile } from "@/features/doctor/profile/profile.logic";
import { fillTemplate } from "@/utils/string.utils";

/* ------------------------------------------------------------------ */
/* Pure logic                                                          */
/* ------------------------------------------------------------------ */

/** "Cardiology workspace · preparing your day" */
export function toSubtitle(profile: DoctorProfile | null): string {
  const { labels } = WELCOME_CONFIG;
  const workspace = profile?.specialty
    ? fillTemplate(labels.workspace, { specialty: profile.specialty })
    : labels.fallbackWorkspace;
  return fillTemplate(labels.subtitle, { workspace });
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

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
    name: profile?.name ?? WELCOME_CONFIG.labels.fallbackName,
    subtitle: toSubtitle(profile),
  };
}
