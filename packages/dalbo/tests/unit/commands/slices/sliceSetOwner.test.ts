import { seedBoth } from "#tests/helpers/fakeContext.ts";
import { describe, expect, it } from "vitest";
import { updateSlice } from "#src/commands/sliceSet.ts";
import {
  CLANKER,
  DEVALBO,
  IN_REPO,
  note,
  set,
  WRITE,
  workspace,
} from "#tests/helpers/sliceCommands.ts";
import { dataOf, plainResult } from "#tests/helpers/plainError.ts";
import { REPO_ID, sliceAddedFact } from "dalbo-facts/shared-test";
import { SLICE, withSlices, sliceIn } from "#tests/unit/commands/slices/slicesToSet.ts";

describe("slice set: owner and note", () => {
  it("says why when a store refuses the update", async () => {
    // Arrange
    const fake = workspace({ failing: "sqlite" });
    const added = sliceAddedFact({});
    seedBoth(fake.rows, added, DEVALBO);

    // Act
    const refused = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, owner: CLANKER }),
    );

    // Assert
    expect(refused).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
  });
});

describe("slice set: an owner alone, with a note", () => {
  it("sets an owner alone, with its note, leaving the state, which then still moves from where it was", async () => {
    // Arrange
    const fake = await sliceIn(SLICE, "building");

    // Act
    const owned = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, owner: CLANKER, note: note("over to you") }),
    );

    // Assert
    expect(dataOf(owned).signed?.map(({ fact }) => fact)).toStrictEqual([
      {
        type: "sliceOwnerSet",
        repoId: REPO_ID,
        atTime: "2026-12-05T23:00:03.000Z",
        sliceId: "slice-001",
        sliceOwner: CLANKER,
        note: "over to you",
      },
    ]);

    // Act, Assert
    await expect(
      updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state: "landed-on-main" })),
    ).resolves.toMatchObject({ success: true });
  });
});

describe("slice set: a state and an owner together (slice-003a2a)", () => {
  it("sets a state and an owner as two rows, at one time with one note, in one write", async () => {
    // Arrange
    const fake = await withSlices();

    // Act
    const both = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, state: "building", owner: CLANKER, note: note("go") }),
    );

    // Assert
    expect(dataOf(both).signed?.map(({ fact }) => fact)).toStrictEqual([
      {
        type: "sliceStateSet",
        repoId: REPO_ID,
        atTime: "2026-12-05T23:00:02.000Z",
        sliceId: "slice-001",
        sliceState: "building",
        stateReason: null,
        atCommit: null,
        note: "go",
      },
      {
        type: "sliceOwnerSet",
        repoId: REPO_ID,
        atTime: "2026-12-05T23:00:02.000Z",
        sliceId: "slice-001",
        sliceOwner: CLANKER,
        note: "go",
      },
    ]);
  });
});

describe("slice set: a state and an owner a store refuses (slice-003a2a)", () => {
  it("keeps neither of the two when a store refuses them", async () => {
    // Arrange
    const fake = workspace({ failing: "evolu" });
    seedBoth(fake.rows, sliceAddedFact({}), DEVALBO);

    // Act
    const refused = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, state: "building", owner: CLANKER }),
    );

    // Assert
    expect(refused).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toStrictEqual([1, 1]);
  });
});

describe("slice set: refused", () => {
  it("refuses nothing to set, a note alone, and a slice that wasn't added", async () => {
    // Arrange
    const fake = workspace({});

    // Act, Assert
    const moved = await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE }));
    expect(plainResult(moved)).toStrictEqual({
      success: false,
      error: {
        code: "NOTHING_TO_SET",
        message: "nothing to set\ngive --state or --owner, with --note if there's more to say",
      },
    });

    // Arrange
    const alone = set({ slice: SLICE, note: note("just this") });

    // Act, Assert
    const unset = await updateSlice(fake.ctx, IN_REPO, WRITE, alone);
    expect(plainResult(unset)).toStrictEqual({
      success: false,
      error: {
        code: "NOTHING_TO_SET",
        message:
          "a note goes on a state or an owner set, not alone\ngive it with --state or --owner",
      },
    });
    const early = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, state: "building" }),
    );
    expect(plainResult(early)).toMatchObject({
      success: false,
      error: { code: "SLICE_NOT_FOUND", message: "no slice slice-001\nadd it before setting it" },
    });
  });
});
