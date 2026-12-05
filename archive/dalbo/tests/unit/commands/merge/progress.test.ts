import { describe, expect, it } from "vitest";
import { inStore } from "../../../../src/commands/facts.ts";
import { type CandidateRequest, candidate } from "../../../../src/commands/merge/candidate.ts";
import { land } from "../../../../src/commands/merge/land.ts";
import type { Context } from "../../../../src/adapters/ports.ts";
import type { MergeType } from "../../../../src/facts/schema.ts";
import { factId } from "../../../../src/facts/store.ts";
import { REPO } from "../../../helpers/coordFacts.ts";
import { runStartedFact } from "../../../helpers/factStoreContract.ts";
import { handOffBranches } from "../../../helpers/handOffs.ts";
import { type Fake, type FakeOptions, fakeContext } from "../../../helpers/fakeContext.ts";

const REQUEST: CandidateRequest = {
  message: "Merge feature",
  branches: ["feature"],
  worktree: undefined,
};
const MERGE_WORKTREE = "/repo-merge";

const listed = <T extends MergeType | "runStarted">(ctx: Context, type: T) =>
  inStore(ctx, "/repo", { kind: "sqlite", author: "reader" }, (store) => store.list(type));

const tried = (fake: Fake, request: Partial<CandidateRequest> = {}) =>
  candidate(fake.ctx, "/repo", { ...REQUEST, ...request });

const byText = (a: string, b: string): number => a.localeCompare(b);

const fresh = (options: FakeOptions = {}) => handOffBranches(fakeContext(options));

describe("candidate: its facts", () => {
  it("records the attempt, each stage's start and end, and how it ended", async () => {
    const fake = await fresh();
    const result = await tried(fake, { author: "clanker-c7" });
    if (!result.success) {
      throw new Error(result.error.message);
    }
    const [attempt] = await listed(fake.ctx, "mergeAttempt");
    expect(attempt).toMatchObject({
      author: "clanker-c7",
      repo: REPO,
      branches: "feature",
      message: "Merge feature",
      onto: "m0",
      tips: "feature@f1",
      attempt: 1,
    });
    const stages = (await listed(fake.ctx, "mergeStage")).map((step) => [step.stage, step.state]);
    expect(
      stages.map(([stage, state]) => `${String(stage)} ${String(state)}`).toSorted(byText),
    ).toEqual(
      ["build", "prepare", "install", "check", "record"]
        .flatMap((stage) => [`${stage} started`, `${stage} passed`])
        .toSorted(byText),
    );
    expect(await listed(fake.ctx, "mergeEnded")).toMatchObject([
      { attempt: attempt?.id, outcome: "passed", error: null, record: result.data.record },
    ]);
  });

  it("numbers a retry of the same tips onto the same main, written as the folder's name", async () => {
    const fake = await fresh();
    await tried(fake);
    await tried(fake, { message: "Merge feature again" });
    await tried(fake, { message: " " });
    const attempts = await listed(fake.ctx, "mergeAttempt");
    const lines = attempts.map(
      (each) => `${String(each.attempt)} ${each.message} by ${String(each.author)}`,
    );
    expect(lines.toSorted(byText)).toEqual([
      "1 Merge feature by repo",
      "2 Merge feature again by repo",
      "null (none) by repo",
    ]);
  });
});

describe("candidate: its facts when refused, and its check's run", () => {
  it("records a refusal before the tips are read, unnumbered, and how it failed", async () => {
    const fake = await fresh();
    await tried(fake, { branches: ["nope"] });
    expect(await listed(fake.ctx, "mergeAttempt")).toMatchObject([
      { onto: null, tips: null, attempt: null },
    ]);
    expect(await listed(fake.ctx, "mergeStage")).toEqual([]);
    expect(await listed(fake.ctx, "mergeEnded")).toMatchObject([
      { outcome: "failed", error: "BRANCH_NOT_FOUND" },
    ]);
  });

  it("names the check's run: the newest started in the merge worktree since the check began", async () => {
    const fake = await fresh();
    const older = runStartedFact({ worktree: MERGE_WORKTREE, at: "2026-12-03T09:00:00.000Z" });
    const newer = runStartedFact({ worktree: MERGE_WORKTREE, at: "2026-12-03T09:30:00.000Z" });
    const elsewhere = runStartedFact({ at: "2026-12-03T09:40:00.000Z" });
    await inStore(fake.ctx, "/repo", { kind: "sqlite", author: "x" }, (store) =>
      store.write([older, newer, elsewhere]),
    );
    await tried(fake);
    const check = (await listed(fake.ctx, "mergeStage")).filter(
      (step) => step.stage === "check" && step.state === "passed",
    );
    expect(check.map((step) => step.run)).toEqual([factId(newer)]);
  });
});

describe("land: its facts", () => {
  it("records a landing, with the attempt whose record it lands", async () => {
    const fake = await fresh();
    const built = await tried(fake);
    const landed = await land(fake.ctx, "/repo", undefined, "clanker-1");
    const [attempt] = await listed(fake.ctx, "mergeAttempt");
    expect(await listed(fake.ctx, "mergeLanded")).toMatchObject([
      {
        author: "clanker-1",
        attempt: attempt?.id,
        outcome: "landed",
        error: null,
        main: built.success ? built.data.record : "",
      },
    ]);
    expect(landed.success).toBe(true);
  });

  it("records a refusal, finding the attempt by its merge when its check failed", async () => {
    const fake = await fresh({ stream: (call) => (call.tool === "node" ? 1 : 0) });
    await tried(fake);
    await land(fake.ctx, "/repo");
    const [attempt] = await listed(fake.ctx, "mergeAttempt");
    expect(await listed(fake.ctx, "mergeLanded")).toMatchObject([
      { attempt: attempt?.id, outcome: "refused", error: "CANDIDATE_UNCHECKED", main: null },
    ]);
  });

  it("records a refusal with no attempt when there's no candidate, or one nothing built", async () => {
    const fake = await fresh();
    await land(fake.ctx, "/repo");
    fake.repo.refs.set("refs/merge/candidate", "f1");
    await land(fake.ctx, "/repo");
    const landings = await listed(fake.ctx, "mergeLanded");
    expect(
      landings.map((each) => `${String(each.attempt)} ${String(each.error)}`).toSorted(byText),
    ).toEqual(["null CANDIDATE_UNCHECKED", "null NO_CANDIDATE"]);
  });
});
