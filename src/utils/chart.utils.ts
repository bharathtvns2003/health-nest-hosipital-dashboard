// Bar-chart maths shared by the dashboard week chart and the analytics histograms.

/**
 * The value the tallest bar is drawn against: the largest value rounded up to a
 * multiple of `step`, so bars leave headroom. With the default step it is just the
 * largest value (never below 1, so an all-zero chart draws flat bars).
 */
export function toScaleMax(values: number[], step = 1): number {
  const max = Math.max(0, ...values);
  return Math.max(step, Math.ceil(max / step) * step);
}

/** `value` as a whole percent of `scale`, for a bar's height. */
export function toPercentOf(value: number, scale: number): number {
  return scale > 0 ? Math.round((value / scale) * 100) : 0;
}
