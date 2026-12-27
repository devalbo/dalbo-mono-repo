import { fakeContext, workspaceFiles, seedBoth } from "../../helpers/fakeContext.ts";
import { describe, expect, it } from "vitest";
import { assignSlice, defineSlice } from "../../../src/commands/sliceAdd.ts";
import { updateSlice } from "../../../src/commands/sliceSet.ts";
import { listSlices } from "../../../src/commands/slicesListed.ts";
import type { BranchStart } from "../../../src/adapters/ports.ts";
import {
  blobSchema,
  commitSchema,
  type PlanPath,
  planPathSchema,
  type SliceState,
} from "dalbo-facts";
import {
  ALL,
  asked,
  CLANKER,
  DEVALBO,
  id,
  IN_REPO,
  note,
  READ,
  set,
  WRITE,
  workspace,
} from "../../helpers/sliceCommands.ts";
import {
  ownerSetFact,
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
} from "dalbo-facts/shared-test";

describe("slices", () => {
  it("is empty before any slice is added", async () => {
    expect(await listSlices(workspace().ctx, IN_REPO, READ, ALL)).toEqual({
      success: true,
      data: [],
    });
  });

  it("shows each slice as its newest facts make it, by id", async () => {
    const fake = workspace();
    for (let n = 0; n < 10; n += 1) {
      await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    }
    await assignSlice(fake.ctx, IN_REPO, WRITE, {
      slice: id("slice-001"),
      agent: CLANKER,
      note: null,
    });
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), state: "building" }));
    await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: id("slice-001"), owner: CLANKER, note: note("halfway") }),
    );
    const listed = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(listed.success && listed.data.map((view) => view.slice).slice(0, 3)).toEqual([
      "slice-001",
      "slice-002",
      "slice-003",
    ]);
    expect(listed.success && listed.data.at(-1)?.slice).toBe("slice-010");
    expect(listed.success && listed.data[0]).toEqual({
      slice: "slice-001",
      name: "promote the minimum from the archive",
      parent: null,
      plan: null,
      started: null,
      branch: null,
      state: "building",
      owner: CLANKER,
      note: "halfway",
      at: "2026-12-05T23:00:12.000Z",
      added: "2026-12-05T23:00:00.000Z",
    });
  });
});

describe("slices: what's shown", () => {
  it("shows a slice that was only set, never added, with no name", async () => {
    const withSets = workspace();
    seedBoth(withSets.rows, stateSetFact({ sliceId: "slice-005" }), DEVALBO);
    seedBoth(withSets.rows, ownerSetFact({ sliceId: "slice-005", note: "taken" }), DEVALBO);
    const shown = await listSlices(withSets.ctx, IN_REPO, READ, ALL);
    expect(shown.success && shown.data).toEqual([
      {
        slice: "slice-005",
        name: null,
        parent: null,
        plan: null,
        started: null,
        branch: null,
        state: "building",
        owner: "clanker-d-albo-1",
        note: "taken",
        at: "2026-12-05T23:12:20.614Z",
        added: null,
      },
    ]);
  });

  it("shows the newest note of its state and owner sets, and another repo's rows not at all", async () => {
    const fake = workspace();
    seedBoth(fake.rows, sliceAddedFact(), DEVALBO);
    seedBoth(fake.rows, stateSetFact({ note: "older" }), DEVALBO);
    const newer = ownerSetFact({ note: "newer", atTime: "2026-12-06T00:00:00.000Z" });
    seedBoth(fake.rows, newer, DEVALBO);
    seedBoth(fake.rows, sliceAddedFact({ repoId: "ffffffffffff", sliceId: "slice-009" }), DEVALBO);
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(shown.success && shown.data.map((view) => [view.slice, view.note])).toEqual([
      ["slice-001", "newer"],
    ]);
  });
});

describe("slices: what's shown of a row the commands don't write", () => {
  it("shows no state for a word off version 1's six, which the moves don't know", async () => {
    const fake = workspace();
    seedBoth(fake.rows, sliceAddedFact(), DEVALBO);
    seedBoth(fake.rows, stateSetFact({ sliceState: "parked" }), DEVALBO);
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(shown.success && shown.data.map((view) => view.state)).toEqual([null]);
  });

  it("shows a start with no plan as started with none", async () => {
    const fake = workspace();
    seedBoth(fake.rows, sliceAddedFact(), DEVALBO);
    seedBoth(fake.rows, sliceStartedOnBranchFact({ docLocation: null, docBlob: null }), DEVALBO);
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(shown.success && shown.data.map((view) => view.started?.plan)).toEqual([null]);
  });
});

describe("slices: a slice started", () => {
  it("shows how it started, and its started plan in place of slice add's", async () => {
    const fake = workspace();
    const facts = [sliceAddedFact(), sliceStartedOnBranchFact()];
    for (const fact of facts) {
      seedBoth(fake.rows, fact, DEVALBO);
    }
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(shown.success && shown.data[0]).toMatchObject({
      slice: "slice-001",
      plan: "docs/dalbo/plans/slice-001-promote-the-minimum.md",
      started: {
        branch: "slice-001-promote-the-minimum",
        onto: "main",
        plan: {
          path: "docs/dalbo/plans/slice-001-promote-the-minimum.md",
          blob: "89abcdef0123456789abcdef0123456789abcdef",
        },
        at: "2026-12-05T23:11:02.117Z",
      },
      at: "2026-12-05T23:11:02.117Z",
    });
  });

  it("holds to its first start, should a second be written anyway", async () => {
    const fake = workspace();
    const later = sliceStartedOnBranchFact({
      sliceBranchName: "slice-001-again",
      docLocation: "docs/dalbo/plans/slice-001-again.md",
      atTime: "2026-12-06T09:00:00.000Z",
    });
    for (const fact of [later, sliceStartedOnBranchFact()]) {
      seedBoth(fake.rows, fact, DEVALBO);
    }
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);
    expect(shown.success && shown.data[0]?.started?.branch).toBe("slice-001-promote-the-minimum");
    expect(shown.success && shown.data[0]?.name).toBeNull();
  });
});

const START = sliceStartedOnBranchFact();
const PLAN_BLOB = START.docBlob ?? "";
const PLAN = START.docLocation ?? "";
const COMMIT = commitSchema.parse("1".repeat(40));
const PARENT = commitSchema.parse("2".repeat(40));
const added = (path: unknown, blob: unknown = PLAN_BLOB) => ({
  path: planPathSchema.parse(path),
  blob: blobSchema.parse(blob),
});

/**
 * What `slices` sees on the branch, `Code` finding `found` there, the slice in `state`, and
 * the branch it started on holding `holding`.
 */
const seen = async (
  found: BranchStart | null,
  state: SliceState | null = "building",
  holding: readonly PlanPath[] = [],
) => {
  const fake = workspace({
    code: {
      holding: { [START.startsFromBranchName]: holding },
      ...(found === null ? {} : { starts: { [START.sliceBranchName]: found } }),
    },
  });
  const facts = [
    sliceAddedFact(),
    START,
    ...(state === null ? [] : [stateSetFact({ sliceState: state })]),
  ];
  for (const fact of facts) {
    seedBoth(fake.rows, fact, DEVALBO);
  }
  const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);
  return shown.success ? shown.data[0]?.branch : undefined;
};

describe("slices: a started slice's branch made, changed or merged", () => {
  it("is made when its first commit adds a file at the plan's path, changed or not (Design 8)", async () => {
    const began = { kind: "began", commit: COMMIT, parent: PARENT } as const;
    expect(await seen({ ...began, added: [added("a.md", "3".repeat(40)), added(PLAN)] })).toEqual({
      kind: "made",
      changed: false,
    });
    expect(await seen({ ...began, added: [added(PLAN, "3".repeat(40))] })).toEqual({
      kind: "made",
      changed: true,
    });
    expect(await seen({ ...began, added: [added("a.md")] })).toEqual({
      kind: "other-plan",
      commit: COMMIT,
      added: [added("a.md")],
    });
  });

  it("is merged when it has no commit of its own and the branch it started on holds the plan (Design 12)", async () => {
    expect(await seen({ kind: "empty" }, "building", [planPathSchema.parse(PLAN)])).toEqual({
      kind: "merged",
    });
    expect(await seen({ kind: "empty" }, "building", [planPathSchema.parse("other.md")])).toEqual({
      kind: "no-commit",
    });
  });
});

describe("slices: a started slice's branch not as it should be", () => {
  it("says when it isn't made, has no commit, or the branch it starts on is gone", async () => {
    expect(await seen(null)).toEqual({ kind: "not-made" });
    expect(await seen({ kind: "empty" })).toEqual({ kind: "no-commit" });
    expect(await seen({ kind: "onto-missing" })).toEqual({ kind: "onto-missing" });
  });

  it("isn't looked at once the slice has ended, and is for one with no state", async () => {
    expect(await seen(null, "landed-on-main")).toBeNull();
    expect(await seen(null, "dropped")).toBeNull();
    expect(await seen(null, null)).toEqual({ kind: "not-made" });
  });
});

describe("slices: filters and stores", () => {
  it("shows only those in a state, with an owner, or both", async () => {
    const fake = workspace();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), state: "building" }));
    await assignSlice(fake.ctx, IN_REPO, WRITE, {
      slice: id("slice-002"),
      agent: CLANKER,
      note: null,
    });
    const ids = async (filter: Parameters<typeof listSlices>[3]) => {
      const listed = await listSlices(fake.ctx, IN_REPO, READ, filter);
      return listed.success ? listed.data.map((view) => view.slice) : [];
    };
    expect(await ids({ state: "building", owner: null })).toEqual(["slice-001"]);
    expect(await ids({ state: null, owner: CLANKER })).toEqual(["slice-002"]);
    expect(await ids({ state: "building", owner: CLANKER })).toEqual([]);
  });

  it("reads the store DALBO_STORE picks, and says why it can't", async () => {
    const fake = workspace({ store: "evolu" });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    const fromEvolu = await listSlices(fake.ctx, IN_REPO, { ...READ, author: DEVALBO }, ALL);
    expect(fromEvolu.success && fromEvolu.data.map((view) => view.slice)).toEqual(["slice-001"]);
    expect(fake.rows.sqlite.size).toBe(0);
    const unnamed = fakeContext({ files: workspaceFiles() });
    expect(await listSlices(unnamed.ctx, IN_REPO, READ, ALL)).toMatchObject({
      success: false,
      error: { code: "AUTHOR_REQUIRED" },
    });
  });
});
