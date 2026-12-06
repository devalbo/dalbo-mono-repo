import { FACTS, type DalboFacts, type FactOf } from "../../src/facts/schema.ts";

/** A slice as `slice add` writes it; `fields` override. Parsed, so every field is branded. */
export const sliceFact = (
  fields: Partial<Record<keyof FactOf<DalboFacts, "slice">, unknown>> = {},
) => ({
  type: "slice" as const,
  ...FACTS.slice.parse({
    repo: "dalbo-mono-repo",
    slice: "slice-001",
    name: "promote the minimum from the archive",
    parent: null,
    plan: "docs/dalbo/plans/slice-001-promote-minimum.md",
    at: "2026-12-05T23:10:39.894Z",
    ...fields,
  }),
});

/** A change to a slice as `slice set` writes it; `fields` override. */
export const sliceUpdateFact = (
  fields: Partial<Record<keyof FactOf<DalboFacts, "sliceUpdate">, unknown>> = {},
) => ({
  type: "sliceUpdate" as const,
  ...FACTS.sliceUpdate.parse({
    repo: "dalbo-mono-repo",
    slice: "slice-001",
    state: "building",
    owner: "clanker-d-albo-1",
    note: null,
    at: "2026-12-05T23:12:20.614Z",
    ...fields,
  }),
});

/** A slice started as `slice start` writes it; `fields` override. */
export const sliceStartedFact = (
  fields: Partial<Record<keyof FactOf<DalboFacts, "sliceStarted">, unknown>> = {},
) => ({
  type: "sliceStarted" as const,
  ...FACTS.sliceStarted.parse({
    repo: "dalbo-mono-repo",
    slice: "slice-001",
    branch: "slice-001-promote-the-minimum",
    onto: "main",
    plan: "docs/dalbo/plans/slice-001-promote-the-minimum.md",
    planBlob: "89abcdef0123456789abcdef0123456789abcdef",
    from: "/tmp/plans/promote.md",
    at: "2026-12-05T23:11:02.117Z",
    ...fields,
  }),
});
