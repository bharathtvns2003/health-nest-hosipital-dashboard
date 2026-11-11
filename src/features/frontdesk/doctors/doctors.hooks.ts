import { useCallback, useEffect, useMemo } from "react";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useNow, useToday } from "@/hooks/time.hooks";
import { timeInIndia } from "@/utils/date.utils";
import { fetchDepartments, fetchDeskDoctors, forgetDeskDoctors } from "./doctors.actions";
import { toDepartmentNames, toDoctorsView } from "./doctors.utils";

/** The fixed department list (loaded once) and code -> name. */
export function useDepartments() {
  const dispatch = useAppDispatch();
  const { data, status } = useAppSelector((s) => s.frontdeskDoctors.departments);
  useEffect(() => {
    if (status === "idle") dispatch(fetchDepartments.request());
  }, [dispatch, status]);
  const names = useMemo(() => toDepartmentNames(data), [data]);
  return { departments: data, names };
}

/**
 * Doctors seeing patients on `date` (null: nothing yet), loaded when the date is first asked
 * for. `reload` asks again (polling, retry). Today's sittings that have ended are marked.
 */
export function useDeskDoctors(date: string | null) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((s) => (date ? s.frontdeskDoctors.byDate[date] : undefined));
  const today = useToday();
  const now = useNow(FRONTDESK_COMMON.clockEveryMs);
  const nowTime = date !== null && date === today && now ? timeInIndia(now) : null;
  const isMissing = date !== null && entry === undefined;

  useEffect(() => {
    if (date && isMissing) dispatch(fetchDeskDoctors.request(date));
  }, [dispatch, date, isMissing]);

  const reload = useCallback(() => {
    if (date) dispatch(fetchDeskDoctors.request(date));
  }, [dispatch, date]);
  const view = useMemo(() => toDoctorsView(entry, nowTime), [entry, nowTime]);
  return { view, doctors: entry?.data ?? [], reload };
}

/** After a token: every cached day is stale (the pages showing one reload it on their own). */
export function useForgetDeskDoctors() {
  const dispatch = useAppDispatch();
  return useCallback(() => dispatch(forgetDeskDoctors()), [dispatch]);
}
