/** The value at quantile `q` (0–1) of `values`, nearest-rank; undefined for no values. */
export const quantile = (values: readonly number[], q: number): number | undefined => {
  if (values.length === 0) {
    return undefined;
  }
  const sorted = values.toSorted((a, b) => a - b);
  const rank = Math.min(sorted.length - 1, Math.max(0, Math.ceil(q * sorted.length) - 1));
  return sorted[rank];
};
