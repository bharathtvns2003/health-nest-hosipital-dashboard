import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ACCESS_CONFIG } from "@/config/admin/access.config";
import { AUTH_ROUTES } from "@/config/auth/routes.config";
import { useSignOut } from "@/features/auth/workspace/workspace.hooks";
import { useHasTokens } from "@/hooks/session.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { setSessionExpiredHandler } from "@/utils/api.utils";
import { clearSessionStorage } from "@/utils/session.utils";
import { toErrorMessage } from "@/utils/store.utils";
import { fetchPlatformMe } from "./access.actions";
import { toAccessPhase } from "./access.utils";

/**
 * Keeps the console behind sign-in and the super admin check: without tokens it goes to
 * sign-in, then asks GET /api/platform/me once per visit to the console.
 */
export function useAdminAccess() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const hasTokens = useHasTokens();
  const access = useAppSelector((state) => state.adminAccess);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      clearSessionStorage();
      router.replace(AUTH_ROUTES.signIn);
    });
  }, [router]);

  useEffect(() => {
    // Storage is only readable after hydration; give it one frame before deciding.
    const timer = window.setTimeout(() => {
      if (!hasTokens) router.replace(AUTH_ROUTES.signIn);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [hasTokens, router]);

  useEffect(() => {
    if (hasTokens) dispatch(fetchPlatformMe.request());
  }, [hasTokens, dispatch]);

  return {
    phase: hasTokens ? toAccessPhase(access) : "checking",
    error: toErrorMessage(access.error, ACCESS_CONFIG.errors),
    onRetry: () => dispatch(fetchPlatformMe.request()),
  };
}

/** The signed-in super admin's account id, once the check has answered. */
export function useCurrentAdminId(): string | null {
  return useAppSelector((state) => state.adminAccess.data?.userId ?? null);
}

/** The sidebar's footer: who is signed in, the workspace switch and sign-out. */
export function useAdminSession() {
  const me = useAppSelector((state) => state.adminAccess.data);
  const { isSigningOut, onSignOut } = useSignOut();
  return {
    name: me?.platformAdmin ? (me.fullName ?? me.phone) : null,
    isSigningOut,
    onSignOut,
  };
}
