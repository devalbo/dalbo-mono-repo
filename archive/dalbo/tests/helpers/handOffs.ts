import { inStore } from "../../src/commands/facts.ts";
import type { FactOf } from "../../src/facts/schema.ts";
import { REPO } from "./coordFacts.ts";
import type { Fake } from "./fakeContext.ts";

/** A hand-off of `branch` at `head`, as `dalbo handoff` writes it. */
export const handOffOf = (branch: string, head: string): FactOf<"handOff"> => ({
  type: "handOff",
  repo: REPO,
  branch,
  head,
  risk: "low",
  slice: null,
  note: null,
  check: "docs-only",
  words: null,
  tests: null,
  mergeNote: null,
  at: "2026-12-03T10:00:00.000Z",
});

/**
 * Hands off every branch but main at its tip, in the store of the folder `from`: `candidate` merges
 * only what was handed off.
 */
export const handOffBranches = async (fake: Fake, from = "/repo"): Promise<Fake> => {
  const handOffs = [...fake.repo.refs]
    .filter(([ref]) => ref !== "main" && !ref.startsWith("refs/"))
    .map(([branch, head]) => handOffOf(branch, head));
  await inStore(fake.ctx, from, { kind: "sqlite", author: "sender" }, (store) =>
    store.write(handOffs),
  );
  return fake;
};
