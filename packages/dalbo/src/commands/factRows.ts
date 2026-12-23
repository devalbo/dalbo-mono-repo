import type { Timestamp, FactId, RepoId } from "dalbo-facts";

/** The rows about one repo: a store can hold several repos' rows, and keeps them apart. */
export const ofRepo = <R extends { readonly repoId: RepoId }>(
  rows: readonly R[],
  repoId: RepoId,
): R[] => rows.filter((row) => row.repoId === repoId);

/** Latest first: by time, then by id, so rows written in the same millisecond still order. */
export const newestFirst = <R extends { readonly atTime: Timestamp; readonly id: FactId }>(
  a: R,
  b: R,
): number => b.atTime.localeCompare(a.atTime) || b.id.localeCompare(a.id);
