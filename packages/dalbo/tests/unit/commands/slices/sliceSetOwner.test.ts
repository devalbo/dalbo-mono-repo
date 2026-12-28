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
    const fake = workspace({ failing: "sqlite" });
    const added = sliceAddedFact();
    seedBoth(fake.rows, added, DEVALBO);
    const refused = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, owner: CLANKER }),
    );
    expect(refused).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
  });
});

describe("slice set: an owner alone, with a note", () => {
  it("sets an owner alone, with its note, leaving the state, which then still moves from where it was", async () => {
    const fake = await sliceIn(SLICE, "building");
    const owned = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, owner: CLANKER, note: note("over to you") }),
    );
    expect(dataOf(owned).signed?.map(({ fact }) => fact)).toEqual([
      {
        type: "sliceOwnerSet",
        repoId: REPO_ID,
        atTime: "2026-12-05T23:00:03.000Z",
        sliceId: "slice-001",
        sliceOwner: CLANKER,
        note: "over to you",
      },
    ]);
    expect(
      await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state: "landed-on-main" })),
    ).toMatchObject({ success: true });
  });
});

describe("slice set: a state and an owner together (slice-003a2a)", () => {
  it("sets a state and an owner as two rows, at one time with one note, in one write", async () => {
    const fake = await withSlices();
    const both = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, state: "building", owner: CLANKER, note: note("go") }),
    );
    expect(dataOf(both).signed?.map(({ fact }) => fact)).toEqual([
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
    const fake = workspace({ failing: "evolu" });
    seedBoth(fake.rows, sliceAddedFact(), DEVALBO);
    const refused = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, state: "building", owner: CLANKER }),
    );
    expect(refused).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toEqual([1, 1]);
  });
});

describe("slice set: refused", () => {
  it("refuses nothing to set, a note alone, and a slice that wasn't added", async () => {
    const fake = workspace();
    expect(plainResult(await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE })))).toEqual(
      {
        success: false,
        error: {
          code: "NOTHING_TO_SET",
          message: "nothing to set\ngive --state or --owner, with --note if there's more to say",
        },
      },
    );
    const alone = set({ slice: SLICE, note: note("just this") });
    expect(plainResult(await updateSlice(fake.ctx, IN_REPO, WRITE, alone))).toEqual({
      success: false,
      error: {
        code: "NOTHING_TO_SET",
        message:
          "a note goes on a state or an owner set, not alone\ngive it with --state or --owner",
      },
    });
    expect(
      plainResult(
        await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state: "building" })),
      ),
    ).toMatchObject({
      success: false,
      error: { code: "SLICE_NOT_FOUND", message: "no slice slice-001\nadd it before setting it" },
    });
  });
});
