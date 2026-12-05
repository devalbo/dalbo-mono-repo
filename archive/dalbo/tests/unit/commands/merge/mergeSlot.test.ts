import { describe, expect, it } from "vitest";
import { inStore } from "../../../../src/commands/facts.ts";
import { candidate, mergeSlotOf } from "../../../../src/commands/merge/candidate.ts";
import type { Fact } from "../../../../src/facts/schema.ts";
import { type FakeOptions, fakeContext } from "../../../helpers/fakeContext.ts";
import { handOffBranches } from "../../../helpers/handOffs.ts";

const REQUEST = { message: "Merge feature", branches: ["feature"], worktree: undefined };
const SLOT = mergeSlotOf("/repo-merge");

const facts = (fake: Awaited<ReturnType<typeof handOffBranches>>) =>
  inStore(fake.ctx, "/repo", { kind: "sqlite", author: "r" }, async (store) => ({
    claims: await store.list("claim"),
    releases: await store.list("release"),
    waits: await store.list("waiting"),
  }));

const tried = async (options: FakeOptions, held: readonly Fact[] = []) => {
  const fake = await handOffBranches(fakeContext(options));
  await inStore(fake.ctx, "/repo", { kind: "sqlite", author: "other" }, (store) =>
    store.write(held),
  );
  return { fake, result: await candidate(fake.ctx, "/repo", { ...REQUEST, author: "clanker-c7" }) };
};

describe("candidate: one at a time in a merge worktree", () => {
  it("holds the worktree's slot from prepare to record, then gives it back", async () => {
    const { fake, result } = await tried({});
    expect(result.success).toBe(true);
    const { claims, releases } = await facts(fake);
    expect(claims).toMatchObject([
      { resource: SLOT, holder: "clanker-c7", pid: 4242, expires: null },
    ]);
    expect(claims[0]?.note).toMatch(/^dalbo candidate \S+$/u);
    expect(releases.map((each) => each.claim)).toEqual(claims.map((each) => each.id));
  });

  it("waits while another candidate holds it, and gives up after an hour with SLOT_BUSY", async () => {
    const other: Fact = {
      type: "claim",
      resource: SLOT,
      holder: "clanker-c8",
      machine: "box",
      pid: 9999,
      expires: null,
      waited: null,
      note: "dalbo candidate a0",
      at: "1970-01-01T00:00:00.000Z",
    };
    // The attempt, build's two steps, then the claim: its start, its look, and an hour later.
    const clock = [0, 0, 0, 0, 0, 3_600_000];
    const { fake, result } = await tried({ clock, alive: [4242, 9999] }, [other]);
    expect(result).toMatchObject({
      error: {
        code: "SLOT_BUSY",
        message: "worktree:/repo-merge didn't come free in an hour: held by clanker-c8",
      },
    });
    expect(fake.printed).toContain("dalbo: waiting for worktree:/repo-merge, held by clanker-c8");
    const { waits, releases } = await facts(fake);
    expect(releases.map((each) => each.claim)).toEqual(waits.map((each) => each.id));
    // Only the merge's objects were made: no ref moved, no worktree touched.
    expect(fake.repo.writes).toEqual(["commit-tree c2 t0+t1 m0,f1"]);
  });
});
