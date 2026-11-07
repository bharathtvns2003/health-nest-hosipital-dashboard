"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Callout } from "@/components/doctor/Callout/Callout";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import type { AccessProblem } from "@/config/errors.config";
import { useHasTokens, useStoredSession } from "@/hooks/session.hooks";
import { setAccessProblemHandler, setSessionExpiredHandler } from "@/utils/api.utils";
import { clearSessionStorage, getStoredSession } from "@/utils/session.utils";
import styles from "./SessionGuard.module.scss";

/**
 * Keeps workspace pages behind sign-in: without stored tokens and a chosen
 * facility it sends the doctor to sign-in, and it does the same when the
 * refresh token stops working. Children render only once signed in, so no
 * page fires requests without a token. When the account itself can't use the
 * workspace (wrong role at this facility, rejected dev token) it shows one
 * explanation instead of every page failing on its own.
 */
export function SessionGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hasTokens = useHasTokens();
  const session = useStoredSession();
  const ready = hasTokens && session !== null;
  // Remembered with its facility: switching facility clears it.
  const [problem, setProblem] = useState<{ problem: AccessProblem; facilityId: string | null } | null>(null);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      clearSessionStorage();
      router.replace(DOCTOR_ROUTES.signIn);
    });
    setAccessProblemHandler((next) => setProblem({ problem: next, facilityId: getStoredSession()?.facilityId ?? null }));
  }, [router]);

  useEffect(() => {
    // Storage is only readable after hydration; give it one frame before deciding.
    const timer = window.setTimeout(() => {
      if (!ready) router.replace(hasTokens ? DOCTOR_ROUTES.facility : DOCTOR_ROUTES.signIn);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [ready, hasTokens, router]);

  if (!ready) return null;
  const current = problem && problem.facilityId === session.facilityId ? problem.problem : null;
  if (!current) return children;

  const copy = DOCTOR_COMMON_CONFIG.accessProblems[current];
  return (
    <div className={styles.problem} role="alert">
      <Callout tone="danger">
        <strong className={styles.title}>{copy.title}</strong>
        <span className={styles.body}>{copy.body}</span>
      </Callout>
      {copy.canSwitchFacility && (
        <Link href={DOCTOR_ROUTES.facility} className={styles.action}>
          {DOCTOR_COMMON_CONFIG.switchFacility}
        </Link>
      )}
    </div>
  );
}
