import { describe, expect, it } from "vitest";
import { defineSlice } from "../../../src/commands/sliceAdd.ts";
import { updateSlice } from "../../../src/commands/sliceSet.ts";
import {
  holdsState,
  SLICE_MOVES,
  SLICE_STATES,
  type SliceState,
} from "../../../src/facts/sliceSchema.ts";
import {
  asked,
  CLANKER,
  id,
  IN_REPO,
  note,
  set,
  WRITE,
  workspace,
} from "../../helpers/sliceCommands.ts";

const SLICE = id("slice-001");

const PART = id("slice-001a");

/** A workspace with slice-001 and its subslice slice-001a added, `slice` in `state` if one's given. */
const withSlice = async (state: SliceState | null = null, slice = SLICE) => {
  const fake = workspace();
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: SLICE }));
  if (state !== null) {
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice, state }));
  }
  return fake;
};

describe("slice set", () => {
  it("sets a first state, whichever a subslice can hold", async () => {
    for (const state of SLICE_STATES) {
      const fake = await withSlice();
      expect(
        await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: PART, state })),
      ).toMatchObject({ success: true });
    }
  });

  it("makes each move the state machine holds, and refuses every other", async () => {
    for (const from of SLICE_STATES) {
      const moves: readonly SliceState[] = SLICE_MOVES[from];
      for (const to of SLICE_STATES) {
        const fake = await withSlice(from, PART);
        const result = await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: PART, state: to }));
        expect(result.success).toBe(moves.includes(to));
      }
    }
  });

  it("refuses merged-to-parent to a slice at the top, first state or not", async () => {
    const refused = {
      success: false,
      error: {
        code: "SLICE_MOVE_INVALID",
        message: "slice-001 has no parent to merge to: a slice at the top is merged-to-main",
      },
    };
    const fresh = await withSlice();
    const top = set({ slice: SLICE, state: "merged-to-parent" });
    expect(await updateSlice(fresh.ctx, IN_REPO, WRITE, top)).toEqual(refused);
    const building = await withSlice("building");
    expect(await updateSlice(building.ctx, IN_REPO, WRITE, top)).toEqual(refused);
    expect(holdsState("merged-to-main", false)).toBe(true);
  });
});

describe("slice set: refusals and the rest", () => {
  it("says which move it refused", async () => {
    const fake = await withSlice("building");
    expect(
      await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state: "planned" })),
    ).toEqual({
      success: false,
      error: {
        code: "SLICE_MOVE_INVALID",
        message: "slice-001 can't move from building to planned",
      },
    });
  });

  it("sets an owner or a note alone, leaving the state, which then still moves from where it was", async () => {
    const fake = await withSlice("building");
    const owned = await updateSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      set({ slice: SLICE, owner: CLANKER, note: note("over to you") }),
    );
    expect(owned.success && owned.data.fact).toMatchObject({ state: null, owner: CLANKER });
    expect(
      await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state: "merged-to-main" })),
    ).toMatchObject({ success: true });
  });

  it("refuses nothing to set, and a slice that wasn't added", async () => {
    const fake = workspace();
    expect(await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE }))).toMatchObject({
      success: false,
      error: { code: "NOTHING_TO_SET" },
    });
    expect(
      await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state: "building" })),
    ).toMatchObject({
      success: false,
      error: { code: "SLICE_NOT_FOUND", message: "no slice slice-001: add it before setting it" },
    });
  });
});
