import { describe, expect, it } from "vitest";
import { defineSlice } from "../../../src/commands/sliceAdd.ts";
import { updateSlice } from "../../../src/commands/sliceSet.ts";
import { SLICE_MOVES, SLICE_STATES, type SliceState } from "../../../src/facts/sliceSchema.ts";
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

/** A workspace with slice-001 added, in `state` if one's given. */
const withSlice = async (state: SliceState | null = null) => {
  const fake = workspace();
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
  if (state !== null) {
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state }));
  }
  return fake;
};

describe("slice set", () => {
  it("sets a first state, whichever it is", async () => {
    for (const state of SLICE_STATES) {
      const fake = await withSlice();
      expect(
        await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state })),
      ).toMatchObject({ success: true });
    }
  });

  it("makes each move the state machine holds, and refuses every other", async () => {
    for (const from of SLICE_STATES) {
      const moves: readonly SliceState[] = SLICE_MOVES[from];
      for (const to of SLICE_STATES) {
        const fake = await withSlice(from);
        const result = await updateSlice(
          fake.ctx,
          IN_REPO,
          WRITE,
          set({ slice: SLICE, state: to }),
        );
        expect(result.success).toBe(moves.includes(to));
      }
    }
  });
});

describe("slice set: refusals and the rest", () => {
  it("says which move it refused", async () => {
    const fake = await withSlice("building");
    expect(
      await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state: "completed" })),
    ).toEqual({
      success: false,
      error: {
        code: "SLICE_MOVE_INVALID",
        message: "slice-001 can't move from building to completed",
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
      await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice: SLICE, state: "handed-off" })),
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
