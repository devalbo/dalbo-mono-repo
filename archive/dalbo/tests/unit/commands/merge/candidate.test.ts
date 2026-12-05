import { describe, expect, it } from "vitest";
import { type CandidateRequest, candidate } from "../../../../src/commands/merge/candidate.ts";
import { CANDIDATE_REF, RECORD_PATH } from "../../../../src/commands/merge/record.ts";
import { type FakeOptions, fakeContext } from "../../../helpers/fakeContext.ts";
import { handOffBranches } from "../../../helpers/handOffs.ts";
import { commitOn, fakeRepo } from "../../../helpers/fakeRepo.ts";
import { moonProjects, runReport } from "../../../helpers/moon.ts";
import { resultFile } from "../../../helpers/results.ts";

const REQUEST: CandidateRequest = {
  message: "Merge feature",
  branches: ["feature"],
  worktree: undefined,
};
const MERGE_WORKTREE = "/repo-merge";

const run = async (options: FakeOptions = {}, request: Partial<CandidateRequest> = {}) => {
  // The clock's readings: twelve before the check (the attempt; build starting and passing; three
  // to claim the merge worktree's slot; prepare and install each starting and passing; the
  // check's window opening; the check stage starting), then the check's own start and end, its
  // passing, and the record row's time.
  const before = Array.from({ length: 12 }, () => 0);
  const clock = [...before, 1000, 84_400, 0, Date.UTC(2026, 11, 2)];
  const fake = await handOffBranches(fakeContext({ clock, ...options }));
  const result = await candidate(fake.ctx, "/repo", { ...REQUEST, ...request });
  return { fake, result };
};

const refused = async (repo = fakeRepo(), request: Partial<CandidateRequest> = {}) => {
  const { result } = await run({ repo }, request);
  expect(repo.writes).toEqual([]);
  return result;
};

const withWorktree = (worktree: { branch: string | undefined; clean: boolean }) => {
  const repo = fakeRepo();
  repo.worktrees.set(MERGE_WORKTREE, { ...worktree, head: "old" });
  return repo;
};

describe("candidate", () => {
  it("builds the merge, checks it in the merge worktree, and records it on top", async () => {
    const { fake, result } = await run();
    if (!result.success) {
      throw new Error(result.error.message);
    }
    const { merge, record } = result.data;
    expect(fake.repo.commits.get(merge)).toMatchObject({
      parents: ["m0", "f1"],
      message: "Merge feature",
      tree: "t0+t1",
    });
    expect(fake.repo.commits.get(record)).toMatchObject({
      parents: [merge],
      message: "record merge onto m0",
    });
    expect(fake.repo.refs.get(CANDIDATE_REF)).toBe(record);
    expect(fake.repo.refs.get("main")).toBe("m0");
    expect(fake.streamed).toEqual([
      { tool: "pnpm", args: ["install", "--frozen-lockfile"], cwd: MERGE_WORKTREE },
      {
        tool: "node",
        args: [`${MERGE_WORKTREE}/packages/dalbo/bin/dalbo.ts`, "all"],
        cwd: MERGE_WORKTREE,
      },
    ]);
    expect(result.data).toMatchObject({ worktree: MERGE_WORKTREE, checkMs: 83_400 });
    expect(fake.files.get(`${MERGE_WORKTREE}/${RECORD_PATH}`)).toContain(
      "| m0 | feature (f1) | 1m 23s | unknown | 2026-12-02 |",
    );
  });
});

describe("candidate: the cache in the record", () => {
  it("records the check's cache share from its run in the merge worktree", async () => {
    const report = runReport([
      { target: "p:lint", status: "cached", ms: 0 },
      { target: "p:css", status: "passed" },
    ]);
    const { fake, result } = await run({
      script: moonProjects({ p: `${MERGE_WORKTREE}/packages/p` }),
      streamWrites: (call): Record<string, string> =>
        call.tool === "node"
          ? {
              [`${MERGE_WORKTREE}/.moon/cache/runReport.json`]: report,
              [`${MERGE_WORKTREE}/packages/p/.check/lint.json`]: resultFile({ durationMs: 37_000 }),
            }
          : {},
    });
    expect(result).toMatchObject({ data: { cache: { tasks: 2, cached: 1, savedMs: 37_000 } } });
    expect(fake.files.get(`${MERGE_WORKTREE}/${RECORD_PATH}`)).toContain("| 1/2, saved 37s |");
  });

  it("merges several branches in order, as one commit with every tip a parent", async () => {
    const repo = fakeRepo();
    repo.refs.set("other", "m0");
    commitOn(repo, "other", "o1", "fix a thing");
    const { result } = await run({ repo }, { branches: ["feature", "other"] });
    if (!result.success) {
      throw new Error(result.error.message);
    }
    expect(repo.commits.get(result.data.merge)).toMatchObject({
      parents: ["m0", "f1", "o1"],
      tree: "t0+t1+t-o1",
    });
  });
});

describe("candidate: refusals before anything is written", () => {
  it("refuses a merge message that isn't one line", async () => {
    for (const message of ["two\nlines", "  "]) {
      expect(await refused(fakeRepo(), { message })).toMatchObject({
        error: { code: "MESSAGE_NOT_ONE_LINE" },
      });
    }
  });

  it("refuses a missing main or branch", async () => {
    const noMain = fakeRepo();
    noMain.refs.delete("main");
    expect(await refused(noMain)).toMatchObject({ error: { code: "BRANCH_NOT_FOUND" } });
    expect(await refused(fakeRepo(), { branches: ["nope"] })).toMatchObject({
      error: { code: "BRANCH_NOT_FOUND", message: "no branch nope" },
    });
  });

  it("refuses a branch with a commit message that has a body", async () => {
    const repo = fakeRepo();
    commitOn(repo, "feature", "f2", "tidy up\n\nbecause");
    expect(await refused(repo)).toMatchObject({
      error: {
        code: "MESSAGE_NOT_ONE_LINE",
        message: "feature has a commit message with a body: tidy up",
      },
    });
  });

  it("refuses a conflict, naming the branch and its files", async () => {
    const repo = fakeRepo();
    repo.conflicts.set("f1", ["a.ts", "b.ts"]);
    expect(await refused(repo)).toMatchObject({
      error: { code: "MERGE_CONFLICT", message: "feature conflicts: a.ts, b.ts" },
    });
  });
});

describe("candidate: the merge worktree", () => {
  it("switches a merge worktree that's there to the new candidate", async () => {
    const repo = withWorktree({ branch: undefined, clean: true });
    const { result } = await run({ repo });
    expect(result.success).toBe(true);
    expect(repo.writes).toContain(`checkout ${MERGE_WORKTREE} c2`);
  });

  it("refuses a folder that isn't a detached, clean worktree of this repo", async () => {
    const stranger = await run({ files: { [`${MERGE_WORKTREE}/notes.txt`]: "" } });
    const onBranch = await run({ repo: withWorktree({ branch: "wip", clean: true }) });
    const dirty = await run({ repo: withWorktree({ branch: undefined, clean: false }) });
    for (const { result } of [stranger, onBranch, dirty]) {
      expect(result).toMatchObject({ error: { code: "WORKTREE_UNUSABLE" } });
    }
    expect(onBranch.result).toMatchObject({ error: { message: /has wip out/u } });
  });

  it("uses the folder --worktree names, from where it's run", async () => {
    const { result } = await run({}, { worktree: "../elsewhere" });
    expect(result).toMatchObject({ data: { worktree: "/elsewhere" } });
  });

  it("throws outside a repo", async () => {
    const fake = await handOffBranches(fakeContext(), "/outside");
    await expect(candidate(fake.ctx, "/outside", REQUEST)).rejects.toThrow("not in a git repo");
  });
});

describe("candidate: the check", () => {
  it("refuses when the install fails", async () => {
    const { result } = await run({ streamCode: 1 });
    expect(result).toMatchObject({ error: { code: "INSTALL_FAILED" } });
  });

  it("leaves the candidate at the unchecked merge when the check fails", async () => {
    const { fake, result } = await run({ stream: (call) => (call.tool === "node" ? 1 : 0) });
    expect(result).toMatchObject({ error: { code: "CHECK_FAILED" } });
    const merge = fake.repo.refs.get(CANDIDATE_REF) ?? "";
    expect(fake.repo.commits.get(merge)?.message).toBe("Merge feature");
  });
});
