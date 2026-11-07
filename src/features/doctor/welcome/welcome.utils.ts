import { WELCOME_CONFIG } from "@/config/doctor/welcome.config";
import type { StaffProfile } from "@/features/doctor/profile/profile.types";
import { fillTemplate } from "@/utils/string.utils";

/** "Cardiology workspace · preparing your day" */
export function toSubtitle(profile: StaffProfile | null): string {
  const { labels } = WELCOME_CONFIG;
  const workspace = profile?.specialty
    ? fillTemplate(labels.workspace, { specialty: profile.specialty })
    : labels.fallbackWorkspace;
  return fillTemplate(labels.subtitle, { workspace });
}
