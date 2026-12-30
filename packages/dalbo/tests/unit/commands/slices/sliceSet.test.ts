import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { updateSlice } from "#src/commands/sliceSet.ts";
import { holdsState, SLICE_MOVES, SMELLY_MOVES, SLICE_STATES, type SliceState } from "dalbo-facts";
import { CLANKER, id, IN_REPO, note, set, WRITE } from "#tests/helpers/sliceCommands.ts";
import { dataOf, plainResult } from "#tests/helpers/plainError.ts";
import { SLICE, withSlices, sliceIn } from "#tests/unit/commands/slices/slicesToSet.ts";

const PART = id("slice-001a");

describe("slice set", () => {
  it("sets a first state, whichever a subslice can hold", async () => {
    // Act, Assert
    for (const state of SLICE_STATES) {
      const fake = await withSlices();
      await expect(
        updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: PART, state })),
      ).resolves.toMatchObject({ success: true });
    }
  });

  it("makes each move the state machine holds, and refuses every other", async () => {
    // Act, Assert
    for (const from of SLICE_STATES) {
      const allowed = new Set<SliceState>([from, ...SLICE_MOVES[from]]);
      for (const to of SLICE_STATES) {
        const fake = await sliceIn(PART, from);
        const result = await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: PART, state: to }));
        expect(result.success).toBe(allowed.has(to));
      }
    }
  });
});

describe("slice set: a state only a subslice can hold", () => {
  it("refuses landed-on-parent to a slice at the top, first state or not", async () => {
    // Arrange
    const refused = {
      success: false,
      error: {
        code: "SLICE_MOVE_INVALID",
        message: "slice-001 has no parent to land on\na slice at the top lands on main",
      },
    };
    const fresh = await withSlices();
    const top = set({ slice: SLICE, state: "landed-on-parent" });

    // Act, Assert
    const moved = await updateSlice(fresh.ctx, IN_REPO, WRITE, top);
    expect(plainResult(moved)).toStrictEqual(refused);

    // Arrange
    const building = await sliceIn(SLICE, "building");

    // Act, Assert
    const again = await updateSlice(building.ctx, IN_REPO, WRITE, top);
    expect(plainResult(again)).toStrictEqual(refused);
    expect(holdsState("landed-on-main", false)).toBe(true);
  });
});

describe("slice set: refusals and the rest", () => {
  it("says which move it refused", async () => {
    // Arrange
    const fake = await sliceIn(SLICE, "landed-on-main");

    // Act, Assert
    const moved = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, state: "planned" }),
    );
    expect(plainResult(moved)).toStrictEqual({
      success: false,
      error: {
        code: "SLICE_MOVE_INVALID",
        message:
          "slice-001 can't move from landed-on-main to planned\nthe moves are drawn in docs/dalbo/slice-lifecycle.md",
      },
    });
  });
});

describe("slice set: the state it's in already", () => {
  it("passes the state a slice is in already, writing nothing; or only what else is given (Design 18)", async () => {
    // Arrange
    const fake = await sliceIn(SLICE, "building");
    const before = fake.rows.sqlite.size;

    // Act
    const again = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, state: "building" }),
    );

    // Assert
    expect(again).toStrictEqual({
      success: true,
      data: { signed: null, already: "building", warning: null },
    });
    expect(fake.rows.sqlite.size).toBe(before);

    // Act
    const noted = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, state: "building", note: note("still at it") }),
    );

    // Assert
    expect(plainResult(noted)).toStrictEqual({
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
    // Act, Assert
    await expect(warnedOf("planned", "landed-on-parent")).resolves.toBe(
      "slice-001a moved from planned to landed-on-parent without being building: allowed, and a smell\nnext time, when its work starts: pnpm dalbo slice set slice-001a --state building --author devalbo",
    );
    for (const [from, to] of SMELLY_MOVES) {
      await expect(warnedOf(from, to)).resolves.toContain(`moved from ${from} to ${to}`);
    }
  });

  it("warns about no other move, nor a first state", async () => {
    // Act, Assert
    for (const { from, to } of PLAIN_MOVES) {
      await expect(warnedOf(from, to)).resolves.toBeNull();
    }
    await expect(warnedOf(null, "landed-on-main")).resolves.toBeNull();

    // Act
    const slices = await withSlices();
    const owner = await updateSlice(
      slices.ctx,
      IN_REPO,
      WRITE,
      set({ slice: PART, owner: CLANKER }),
    );

    // Assert
    expect(dataOf(owner).warning).toBeNull();
  });
});
