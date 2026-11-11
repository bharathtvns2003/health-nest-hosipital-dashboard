import { useEffect, useMemo, useState } from "react";
import { TRAIL_CONFIG } from "@/config/frontdesk/trail.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useToday } from "@/hooks/time.hooks";
import { addDaysISO } from "@/utils/date.utils";
import { toErrorMessage } from "@/utils/store.utils";
import { fetchTrail } from "./trail.actions";
import { isValidRange, toCountLabel, toTrailRow } from "./trail.utils";

/** The review trail over a range of days (the last week until the admin picks another). */
export function useTrail() {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((s) => s.frontdeskTrail);
  const today = useToday();
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const from = range?.from ?? (today ? addDaysISO(today, 1 - TRAIL_CONFIG.defaultDays) : "");
  const to = range?.to ?? today ?? "";
  const isValid = isValidRange(from, to);

  useEffect(() => {
    if (isValid) dispatch(fetchTrail.request({ from, to }));
  }, [dispatch, from, to, isValid]);

  const rows = useMemo(() => data.map(toTrailRow), [data]);
  return {
    isLoading: status === "idle" || status === "loading",
    error: isValid ? toErrorMessage(error, TRAIL_CONFIG.errors) : TRAIL_CONFIG.labels.tooLong,
    from,
    to,
    max: today ?? "",
    onFromChange: (value: string) => setRange({ from: value, to }),
    onToChange: (value: string) => setRange({ from, to: value }),
    rows,
    countLabel: toCountLabel(rows.length),
  };
}
