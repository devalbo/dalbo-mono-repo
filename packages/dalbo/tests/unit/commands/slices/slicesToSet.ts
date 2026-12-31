import { defineSlice } from "#src/commands/sliceAdd.ts";
import { updateSlice } from "#src/commands/sliceSet.ts";
import type { SliceState } from "dalbo-facts";
import { asked, id, IN_REPO, set, WRITE, workspace } from "#tests/helpers/sliceCommands.ts";

const SLICE = id("slice-001");

/** A workspace with slice-001 and its subslice slice-001a added. */
const withSlices = async (): Promise<ReturnType<typeof workspace>> => {
  const fake = workspace({});
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ parent: SLICE }));
  return fake;
};

/** The same, with `slice` in `state`; null for none yet. */
const sliceIn = async (
  slice: ReturnType<typeof id>,
  state: SliceState | null,
): Promise<ReturnType<typeof workspace>> => {
  const fake = await withSlices();
  if (state !== null) {
    await updateSlice(fake.ctx, IN_REPO, WRITE, set({ slice, state }));
  }
  return fake;
};

export { SLICE, withSlices, sliceIn };
