import { describe, expect, it } from "vitest";
import { candidate } from "../../../../src/commands/merge/candidate.ts";
import { land } from "../../../../src/commands/merge/land.ts";
import { CANDIDATE_REF } from "../../../../src/commands/merge/record.ts";
import { fakeContext } from "../../../helpers/fakeContext.ts";
import { handOffBranches } from "../../../helpers/handOffs.ts";
import { commitOn, fakeRepo } from "../../../helpers/fakeRepo.ts";

/** A repo whose candidate for `feature` passed its check. */
const checked = async () => {
  const fake = await handOffBranches(fakeContext());
  const built = await candidate(fake.ctx, "/repo", {
    message: "Merge feature",
    branches: ["feature"],
    worktree: undefined,
  });
  if (!built.success) {
    throw new Error(built.error.message);
  }
  return { fake, record: built.data.record };
};

describe("land", () => {
  it("fast-forwards main to the checked candidate and clears it", async () => {
    const { fake, record } = await checked();
    expect(await land(fake.ctx, "/repo")).toEqual({
      success: true,
      data: { main: record, line: "Merge feature" },
    });
    expect(fake.repo.refs.get("main")).toBe(record);
    expect(fake.repo.refs.has(CANDIDATE_REF)).toBe(false);
  });

  it("lands into the folder --worktree names", async () => {
    const { fake, record } = await checked();
    fake.repo.worktrees.set("/main", { branch: "main", head: "m0", clean: true });
    fake.repo.worktrees.set("/repo", { branch: "feature", head: "f1", clean: true });
    expect(await land(fake.ctx, "/repo", "../main")).toMatchObject({ data: { main: record } });
  });
});

describe("land: refusals", () => {
  it("refuses a folder not on main, or with changes", async () => {
    const { fake } = await checked();
    fake.repo.worktrees.set("/repo", { branch: "feature", head: "f1", clean: true });
    expect(await land(fake.ctx, "/repo")).toMatchObject({
      error: { code: "NOT_ON_MAIN", message: "/repo has feature out, not main" },
    });
    fake.repo.worktrees.set("/repo", { branch: undefined, head: "m0", clean: true });
    expect(await land(fake.ctx, "/repo")).toMatchObject({
      error: { message: "/repo has a detached HEAD out, not main" },
    });
    fake.repo.worktrees.set("/repo", { branch: "main", head: "m0", clean: false });
    expect(await land(fake.ctx, "/repo")).toMatchObject({
      error: { code: "TREE_DIRTY" },
    });
  });

  it("refuses with no candidate, or one that hasn't passed its check", async () => {
    const fake = fakeContext();
    expect(await land(fake.ctx, "/repo")).toMatchObject({
      error: { code: "NO_CANDIDATE" },
    });
    fake.repo.refs.set(CANDIDATE_REF, "f1");
    expect(await land(fake.ctx, "/repo")).toMatchObject({
      error: { code: "CANDIDATE_UNCHECKED" },
    });
  });

  it("refuses when main has moved since the candidate was built", async () => {
    const { fake } = await checked();
    commitOn(fake.repo, "main", "m1", "someone else landed");
    expect(await land(fake.ctx, "/repo")).toMatchObject({
      error: { code: "MAIN_MOVED" },
    });
    expect(fake.repo.refs.get("main")).toBe("m1");
  });

  it("throws on a record commit with no parent", async () => {
    const repo = fakeRepo();
    repo.commits.set("r", { parents: [], message: "record merge onto m0", tree: "t" });
    repo.refs.set(CANDIDATE_REF, "r");
    const fake = fakeContext({ repo });
    await expect(land(fake.ctx, "/repo")).rejects.toThrow("has no parent");
  });
});
