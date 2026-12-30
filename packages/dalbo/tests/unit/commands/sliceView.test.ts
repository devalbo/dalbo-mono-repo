import { dataOf } from "#tests/helpers/plainError.ts";
import { fakeContext, workspaceFiles, seedBoth } from "#tests/helpers/fakeContext.ts";
import { describe, expect, it } from "vitest";
import { assignSlice, defineSlice } from "#src/commands/sliceAdd.ts";
import { updateSlice } from "#src/commands/sliceSet.ts";
import { listSlices } from "#src/commands/slicesListed.ts";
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
} from "#tests/helpers/sliceCommands.ts";
import {
  ownerSetFact,
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
} from "dalbo-facts/shared-test";

describe("slices", () => {
  it("is empty before any slice is added", async () => {
    // Act, Assert
    await expect(listSlices(workspace({}).ctx, IN_REPO, READ, ALL)).resolves.toStrictEqual({
      success: true,
      data: [],
    });
  });
});

describe("slices, each as its newest facts make it", () => {
  it("shows each slice as its newest facts make it, by id", async () => {
    // Arrange
    const fake = workspace({});
    for (const each of Array.from({ length: 10 }, () => asked({}))) {
      await defineSlice(fake.ctx, IN_REPO, WRITE, each);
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

    // Act
    const listed = await listSlices(fake.ctx, IN_REPO, READ, ALL);

    // Assert
    expect(
      dataOf(listed)
        .map((view) => view.slice)
        .slice(0, 3),
    ).toStrictEqual(["slice-001", "slice-002", "slice-003"]);
    expect(dataOf(listed).at(-1)?.slice).toBe("slice-010");
    expect(dataOf(listed)[0]).toStrictEqual({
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
    // Arrange
    const withSets = workspace({});
    seedBoth(withSets.rows, stateSetFact({ sliceId: "slice-005" }), DEVALBO);
    seedBoth(withSets.rows, ownerSetFact({ sliceId: "slice-005", note: "taken" }), DEVALBO);

    // Act
    const shown = await listSlices(withSets.ctx, IN_REPO, READ, ALL);

    // Assert
    expect(dataOf(shown)).toStrictEqual([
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
    // Arrange
    const fake = workspace({});
    seedBoth(fake.rows, sliceAddedFact({}), DEVALBO);
    seedBoth(fake.rows, stateSetFact({ note: "older" }), DEVALBO);
    const newer = ownerSetFact({ note: "newer", atTime: "2026-12-06T00:00:00.000Z" });
    seedBoth(fake.rows, newer, DEVALBO);
    seedBoth(fake.rows, sliceAddedFact({ repoId: "ffffffffffff", sliceId: "slice-009" }), DEVALBO);

    // Act
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);

    // Assert
    expect(dataOf(shown).map((view) => [view.slice, view.note])).toStrictEqual([
      ["slice-001", "newer"],
    ]);
  });
});

describe("slices: what's shown of a row the commands don't write", () => {
  it("shows no state for a word off version 1's six, which the moves don't know", async () => {
    // Arrange
    const fake = workspace({});
    seedBoth(fake.rows, sliceAddedFact({}), DEVALBO);
    seedBoth(fake.rows, stateSetFact({ sliceState: "parked" }), DEVALBO);

    // Act
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);

    // Assert
    expect(dataOf(shown).map((view) => view.state)).toStrictEqual([null]);
  });

  it("shows a start with no plan as started with none", async () => {
    // Arrange
    const fake = workspace({});
    seedBoth(fake.rows, sliceAddedFact({}), DEVALBO);
    seedBoth(fake.rows, sliceStartedOnBranchFact({ docLocation: null, docBlob: null }), DEVALBO);

    // Act
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);

    // Assert
    expect(dataOf(shown).map((view) => view.started?.plan)).toStrictEqual([null]);
  });
});

describe("slices: a slice started", () => {
  it("shows how it started, and its started plan in place of slice add's", async () => {
    // Arrange
    const fake = workspace({});
    const facts = [sliceAddedFact({}), sliceStartedOnBranchFact({})];
    for (const fact of facts) {
      seedBoth(fake.rows, fact, DEVALBO);
    }

    // Act
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);

    // Assert
    expect(dataOf(shown)[0]).toMatchObject({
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
});

describe("slices: a slice started twice", () => {
  it("holds to its first start, should a second be written anyway", async () => {
    // Arrange
    const fake = workspace({});
    const later = sliceStartedOnBranchFact({
      sliceBranchName: "slice-001-again",
      docLocation: "docs/dalbo/plans/slice-001-again.md",
      atTime: "2026-12-06T09:00:00.000Z",
    });
    for (const fact of [later, sliceStartedOnBranchFact({})]) {
      seedBoth(fake.rows, fact, DEVALBO);
    }

    // Act
    const shown = await listSlices(fake.ctx, IN_REPO, READ, ALL);

    // Assert
    expect(dataOf(shown)[0]?.started?.branch).toBe("slice-001-promote-the-minimum");
    expect(dataOf(shown)[0]?.name).toBeNull();
  });
});

describe("slices: filters and stores", () => {
  it("shows only those in a state, with an owner, or both", async () => {
    // Arrange
    const fake = workspace({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), state: "building" }));
    await assignSlice(fake.ctx, IN_REPO, WRITE, {
      slice: id("slice-002"),
      agent: CLANKER,
      note: null,
    });
    const ids = async (filter: Parameters<typeof listSlices>[3]) => {
      const listed = await listSlices(fake.ctx, IN_REPO, READ, filter);
      return dataOf(listed).map((view) => view.slice);
    };

    // Act, Assert
    await expect(ids({ state: "building", owner: null })).resolves.toStrictEqual(["slice-001"]);
    await expect(ids({ state: null, owner: CLANKER })).resolves.toStrictEqual(["slice-002"]);
    await expect(ids({ state: "building", owner: CLANKER })).resolves.toStrictEqual([]);
  });

  it("reads the store DALBO_STORE picks, and says why it can't", async () => {
    // Arrange
    const fake = workspace({ store: "evolu" });
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));

    // Act
    const fromEvolu = await listSlices(fake.ctx, IN_REPO, { ...READ, author: DEVALBO }, ALL);

    // Assert
    expect(dataOf(fromEvolu).map((view) => view.slice)).toStrictEqual(["slice-001"]);
    expect(fake.rows.sqlite.size).toBe(0);

    // Arrange
    const unnamed = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });

    // Act, Assert
    await expect(listSlices(unnamed.ctx, IN_REPO, READ, ALL)).resolves.toMatchObject({
      success: false,
      error: { code: "AUTHOR_REQUIRED" },
    });
  });
});
