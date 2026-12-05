import { describe, expect, it } from "vitest";
import { inStore } from "../../../../src/commands/facts.ts";
import { candidate } from "../../../../src/commands/merge/candidate.ts";
import type { Fact } from "../../../../src/facts/schema.ts";
import { factId } from "../../../../src/facts/store.ts";
import { REPO } from "../../../helpers/coordFacts.ts";
import { fakeContext } from "../../../helpers/fakeContext.ts";
import { handOffOf } from "../../../helpers/handOffs.ts";

const REQUEST = { message: "Merge feature", branches: ["feature"], worktree: undefined };

/** A candidate for `feature` (at f1) in a store holding `facts`. */
const tried = async (facts: readonly Fact[]) => {
  const fake = fakeContext();
  await inStore(fake.ctx, "/repo", { kind: "sqlite", author: "sender" }, (store) =>
    store.write(facts),
  );
  return { fake, result: await candidate(fake.ctx, "/repo", REQUEST) };
};

const verdictOn = (
  handOff: Fact,
  verdict: "approved" | "changes-requested" | "rejected",
): Fact => ({
  type: "verdict",
  handOff: factId(handOff),
  commit: "f1",
  verdict,
  note: null,
  at: "2026-12-03T10:01:00.000Z",
});

describe("candidate: only what was handed off", () => {
  it("refuses a branch with no hand-off, or one at another commit, or in another repo", async () => {
    for (const facts of [
      [],
      [handOffOf("feature", "f0")],
      [handOffOf("other", "f1")],
      [{ ...handOffOf("feature", "f1"), repo: "another-repo" }],
    ]) {
      const { fake, result } = await tried(facts);
      expect(result).toMatchObject({
        error: {
          code: "NOT_HANDED_OFF",
          message:
            "feature at f1 has no hand-off: hand it off at that commit (dalbo handoff --branch feature), then try again",
        },
      });
      expect(fake.repo.writes).toEqual([]);
    }
  });

  it("refuses a hand-off sent back or rejected, and takes one approved or not yet reviewed", async () => {
    const handOff = handOffOf("feature", "f1");
    const sentBack = await tried([handOff, verdictOn(handOff, "changes-requested")]);
    expect(sentBack.result).toMatchObject({
      error: { message: "feature at f1: its hand-off was sent back with changes requested" },
    });
    const rejected = await tried([handOff, verdictOn(handOff, "rejected")]);
    expect(rejected.result).toMatchObject({
      error: { message: "feature at f1: its hand-off was rejected" },
    });
    expect((await tried([handOff, verdictOn(handOff, "approved")])).result.success).toBe(true);
    expect((await tried([handOff])).result.success).toBe(true);
  });
});

describe("candidate: which hand-off counts, and its record", () => {
  it("takes a hand-off at a short head, and the newest of two at the same commit", async () => {
    const short = { ...handOffOf("feature", "f"), repo: REPO };
    expect((await tried([short])).result.success).toBe(true);
    const old = handOffOf("feature", "f1");
    const again = { ...handOffOf("feature", "f1"), at: "2026-12-03T10:02:00.000Z" };
    const { result } = await tried([old, verdictOn(old, "changes-requested"), again]);
    expect(result.success).toBe(true);
  });

  it("records the refusal as the attempt's end, with its tips read", async () => {
    const { fake } = await tried([]);
    const ended = await inStore(
      fake.ctx,
      "/repo",
      { kind: "sqlite", author: "r" },
      async (store) => ({
        attempts: await store.list("mergeAttempt"),
        ends: await store.list("mergeEnded"),
      }),
    );
    expect(ended.attempts).toMatchObject([{ tips: "feature@f1", attempt: 1 }]);
    expect(ended.ends).toMatchObject([{ outcome: "failed", error: "NOT_HANDED_OFF" }]);
  });
});
