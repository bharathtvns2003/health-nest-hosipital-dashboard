"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Callout } from "@/components/Callout/Callout";
import { AUTH_ROUTES } from "@/config/auth/routes.config";
import { ACCESS_CONFIG, type STAFF_TYPES } from "@/config/auth/workspace.config";
import type { AccessProblem } from "@/config/errors.config";
import { useHasTokens, useStoredSession } from "@/hooks/session.hooks";
import { setAccessProblemHandler, setSessionExpiredHandler } from "@/utils/api.utils";
import { clearSessionStorage, getStoredSession } from "@/utils/session.utils";
import styles from "./SessionGuard.module.scss";

type SessionGuardProps = {
  /** The roles that may open this workspace, e.g. ["FRONT_DESK", "FACILITY_ADMIN"]. */
  allow: readonly (typeof STAFF_TYPES)[number][];
  children: ReactNode;
};

/**
 * Keeps a workspace behind sign-in: without tokens it sends people to sign-in, and without a
 * session for one of `allow`'s roles (or none chosen yet) to the workspace chooser. It does the
 * same when the refresh token stops working. Children render only once allowed, so no page fires
 * requests without a token. When the account itself can't use the workspace (wrong role at this
 * facility, rejected dev token) it shows one explanation instead of every page failing on its own.
 */
export function SessionGuard({ allow, children }: SessionGuardProps) {
  const router = useRouter();
  const hasTokens = useHasTokens();
  const session = useStoredSession();
  const ready = hasTokens && session !== null && allow.includes(session.staffType);
  // Remembered with its facility: switching workspace clears it.
  const [problem, setProblem] = useState<{ problem: AccessProblem; facilityId: string | null } | null>(null);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      clearSessionStorage();
      router.replace(AUTH_ROUTES.signIn);
    });
    setAccessProblemHandler((next) => setProblem({ problem: next, facilityId: getStoredSession()?.facilityId ?? null }));
  }, [router]);

  useEffect(() => {
    // Storage is only readable after hydration; give it one frame before deciding.
    const timer = window.setTimeout(() => {
      if (!ready) router.replace(hasTokens ? AUTH_ROUTES.workspace : AUTH_ROUTES.signIn);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [ready, hasTokens, router]);

  if (!ready) return null;
  const current = problem && problem.facilityId === session.facilityId ? problem.problem : null;
  if (!current) return children;

  const copy = ACCESS_CONFIG.accessProblems[current];
  return (
    <div className={styles.problem} role="alert">
      <Callout tone="danger">
        <strong className={styles.title}>{copy.title}</strong>
        <span className={styles.body}>{copy.body}</span>
      </Callout>
      {copy.canSwitch && (
        <Link href={AUTH_ROUTES.workspace} className={styles.action}>
          {ACCESS_CONFIG.switchWorkspace}
        </Link>
      )}
    </div>
  );
}
