// The super admin check every signed-in account may make (front-desk contract §15.1).
import { ENDPOINTS } from "@/constants/endpoints";
import type { PlatformMe } from "@/features/auth/workspace/workspace.types";
import { apiClient } from "@/utils/api.utils";

export const platformApi = {
  me: () => apiClient.get<PlatformMe>(ENDPOINTS.platformMe),
  /**
   * Whether to offer the console. A failure only hides the console: a server without the
   * console routes must not stop staff from signing in.
   */
  isPlatformAdmin: async () => {
    try {
      return (await apiClient.get<PlatformMe>(ENDPOINTS.platformMe)).platformAdmin;
    } catch {
      return false;
    }
  },
};
