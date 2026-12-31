import { merge, multiple, object } from "@optique/core";
import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { type SliceId, sliceIdSchema } from "dalbo-facts";
import { argumentOf, nameOf } from "#src/catalog/parsers.ts";
import { suggested } from "#src/catalog/said.ts";
import { PASSED, refuse } from "#src/cli/args.ts";
import { author, relay, writeOf } from "#src/cli/sliceCli.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import {
  firstStartOf,
  type SliceFacts,
  sliceFactsOf,
  viewSlices,
} from "#src/commands/sliceView.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import type { SliceToTry } from "#src/commits/conflicts.contract.ts";
import { conflictsOf } from "#src/commits/conflicts.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { conflictsPrinted } from "./conflictsPrinted.ts";

/** `dalbo view conflicts` (slice-048): which slices' branches conflict with `main`, as it is now. A read. */

const VIEW = "view conflicts";

/** Every slice that's building, the first started first, one with no start kept last (Design 3). */
const buildingIn = (facts: SliceFacts): readonly SliceToTry[] => {
  const building = viewSlices(facts).filter(({ state }) => state === "building");
  const started = building.flatMap(({ slice, started: start }) =>
    start === null ? [] : [{ slice, branch: start.branch, at: start.at }],
  );
  return [
    ...started
      .toSorted((one, other) => one.at.localeCompare(other.at))
      .map(({ slice, branch }) => ({ slice, branch })),
    ...building.flatMap(({ slice, started: start }) =>
      start === null ? [{ slice, branch: null }] : [],
    ),
  ];
};

/** The slices typed, each once, or every one that's building with none typed. */
export const slicesToTry = (
  facts: SliceFacts,
  typed: readonly SliceId[],
): CommandResult<readonly SliceToTry[]> => {
  if (typed.length === 0) return succeeded(buildingIn(facts));
  const known = new Set(viewSlices(facts).map(({ slice }) => slice));
  const unknown = typed.find((slice) => !known.has(slice));
  if (unknown !== undefined)
    return failed(
      "SLICE_NOT_FOUND",
      message`no slice ${value(unknown)}${lineBreak()}${commandLine(suggested("slices", [], ""))} lists those there are`,
    );
  return succeeded(
    [...new Set(typed)].map((slice) => ({
      slice,
      branch: firstStartOf(facts.sliceStartedOnBranch, slice)?.sliceBranchName ?? null,
    })),
  );
};

/** The store is closed before git is asked, so nobody waits on the tries. */
export const VIEW_CONFLICTS = recorded(
  nameOf(VIEW),
  merge(
    object({
      slices: multiple(argumentOf(VIEW, "slice", sliceIdSchema, sliceIdSchema.parse("slice-001"))),
      author,
      relay,
    }),
    WHY,
  ),
  async (ctx, asked, cwd) => {
    const read = await withStore(ctx, cwd, writeOf(asked), async (store, { repoId, root }) => {
      const sliceFacts = await sliceFactsOf(store.list, repoId);
      const slices = slicesToTry(sliceFacts, asked.slices);
      return slices.success ? succeeded({ slices: slices.data, root }) : slices;
    });
    if (!read.success) return refuse(ctx, read.error);
    const answer = await conflictsOf(ctx.merges, read.data.root, read.data.slices);
    ctx.print(conflictsPrinted(answer));
    return PASSED;
  },
);
