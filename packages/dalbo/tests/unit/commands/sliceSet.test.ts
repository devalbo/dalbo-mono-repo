import { seedBoth } from "../../helpers/fakeContext.ts";
import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { defineSlice } from "../../../src/commands/sliceAdd.ts";
import { updateSlice } from "../../../src/commands/sliceSet.ts";
import { holdsState, SLICE_MOVES, SMELLY_MOVES, SLICE_STATES, type SliceState } from "dalbo-facts";
import {
  asked,
  CLANKER,
  DEVALBO,
  id,
  IN_REPO,
  note,
  set,
  WRITE,
  workspace,
} from "../../helpers/sliceCommands.ts";
import { dataOf, plainResult } from "../../helpers/plainError.ts";
import { REPO_ID, sliceAddedFact } from "dalbo-facts/shared-test";

const SLICE = id("slice-001");

const PART = id("slice-001a");

/** A workspace with slice-001 and its subslice slice-001a added. */
const withSlices = async () => {
  const fake = workspace();
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: SLICE }));
  return fake;
};

/** The same, with `slice` in `state`; null for none yet. */
const sliceIn = async (slice: ReturnType<typeof id>, state: SliceState | null) => {
  const fake = await withSlices();
  if (state !== null) {
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice, state }));
  }
  return fake;
};

describe("slice set", () => {
  it("sets a first state, whichever a subslice can hold", async () => {
    for (const state of SLICE_STATES) {
      const fake = await withSlices();
      expect(
        await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: PART, state })),
      ).toMatchObject({ success: true });
    }
  });

  it("makes each move the state machine holds, and refuses every other", async () => {
    for (const from of SLICE_STATES) {
      const allowed = new Set<SliceState>([from, ...SLICE_MOVES[from]]);
      for (const to of SLICE_STATES) {
        const fake = await sliceIn(PART, from);
        const result = await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: PART, state: to }));
        expect(result.success).toBe(allowed.has(to));
      }
    }
  });

  it("refuses landed-on-parent to a slice at the top, first state or not", async () => {
    const refused = {
      success: false,
      error: {
        code: "SLICE_MOVE_INVALID",
        message: "slice-001 has no parent to land on\na slice at the top lands on main",
      },
    };
    const fresh = await withSlices();
    const top = set({ slice: SLICE, state: "landed-on-parent" });
    expect(plainResult(await updateSlice(fresh.ctx, IN_REPO, WRITE, top))).toEqual(refused);
    const building = await sliceIn(SLICE, "building");
    expect(plainResult(await updateSlice(building.ctx, IN_REPO, WRITE, top))).toEqual(refused);
    expect(holdsState("landed-on-main", false)).toBe(true);
  });
});

describe("slice set: refusals and the rest", () => {
  it("says which move it refused", async () => {
    const fake = await sliceIn(SLICE, "landed-on-main");
    expect(
      plainResult(
        await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state: "planned" })),
      ),
    ).toEqual({
      success: false,
      error: {
        code: "SLICE_MOVE_INVALID",
        message:
          "slice-001 can't move from landed-on-main to planned\nthe moves are drawn in docs/dalbo/slice-lifecycle.md",
      },
    });
  });

  it("passes the state a slice is in already, writing nothing; or only what else is given (Design 18)", async () => {
    const fake = await sliceIn(SLICE, "building");
    const before = fake.rows.sqlite.size;
    const again = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, state: "building" }),
    );
    expect(again).toEqual({
      success: true,
      data: { signed: null, already: "building", warning: null },
    });
    expect(fake.rows.sqlite.size).toBe(before);
    const noted = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, state: "building", note: note("still at it") }),
    );
    expect(plainResult(noted)).toEqual({
      success: false,
      error: {
        code: "NOTHING_TO_SET",
        message:
          "slice-001 is building already, and a note goes on a state or an owner set\ngive the note with --owner, or with the move it's about",
      },
    });
    expect(fake.rows.sqlite.size).toBe(before);
  });
});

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

/** What `slice set` warns, moving the subslice from `from` (null: no state yet) to `to`, said plainly. */
const warnedOf = async (from: SliceState | null, to: SliceState) => {
  const fake = await sliceIn(PART, from);
  const done = await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: PART, state: to }));
  if (!done.success) {
    throw new Error(`${String(from)} to ${to} was refused`);
  }
  return done.data.warning === null ? null : formatMessage(done.data.warning, { quotes: false });
};

const isSmelly = (from: SliceState, to: SliceState) =>
  SMELLY_MOVES.some(([a, b]) => a === from && b === to);
/** Every move the state machine holds that isn't a smelly one. */
const PLAIN_MOVES = SLICE_STATES.flatMap((from) =>
  SLICE_MOVES[from].filter((to) => !isSmelly(from, to)).map((to) => ({ from, to })),
);

describe("slice set: smelly moves (Design 15)", () => {
  it("makes each smelly move, and warns about it, saying what would have kept the record", async () => {
    expect(await warnedOf("planned", "landed-on-parent")).toBe(
      "slice-001a moved from planned to landed-on-parent without being building: allowed, and a smell\nnext time, when its work starts: pnpm dalbo slice set slice-001a --state building --author devalbo",
    );
    for (const [from, to] of SMELLY_MOVES) {
      expect(await warnedOf(from, to)).toContain(`moved from ${from} to ${to}`);
    }
  });

  it("warns about no other move, nor a first state", async () => {
    for (const { from, to } of PLAIN_MOVES) {
      expect(await warnedOf(from, to)).toBeNull();
    }
    expect(await warnedOf(null, "landed-on-main")).toBeNull();
    const owner = await updateSlice(
      (await withSlices()).ctx,
      IN_REPO,
      WRITE,
      set({ slice: PART, owner: CLANKER }),
    );
    expect(dataOf(owner).warning).toBeNull();
  });
});
