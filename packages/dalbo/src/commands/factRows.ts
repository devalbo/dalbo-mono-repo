import type { FactId } from "../facts/schema.ts";
import type { FactTime, Repo } from "../facts/sliceSchema.ts";

/** The facts about one repo: a store can hold several repos' facts, and keeps them apart. */
export const ofRepo = <R extends { readonly repo: Repo }>(rows: readonly R[], repo: Repo): R[] =>
  rows.filter((row) => row.repo === repo);

/** Latest first: by time, then by id, so facts written in the same millisecond still order. */
export const newestFirst = <R extends { readonly at: FactTime; readonly id: FactId }>(
  a: R,
  b: R,
): number => b.at.localeCompare(a.at) || b.id.localeCompare(a.id);
