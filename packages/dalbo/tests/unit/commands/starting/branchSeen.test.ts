import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  blobSchema,
  commitSchema,
  type PlanPath,
  planPathSchema,
  type SliceState,
} from "dalbo-facts";
import { sliceAddedFact, sliceStartedOnBranchFact, stateSetFact } from "dalbo-facts/shared-test";
import type { BranchStart } from "#src/adapters/ports.ts";
import { listSlices } from "#src/commands/slicesListed.ts";
import { seedBoth } from "#tests/helpers/fakeContext.ts";
import { ALL, DEVALBO, IN_REPO, READ, workspace } from "#tests/helpers/sliceCommands.ts";

/** What `slices` says of a started slice's branch. */

const START = sliceStartedOnBranchFact();
const PLAN_BLOB = START.docBlob ?? "";
const PLAN = START.docLocation ?? "";
const COMMIT = commitSchema.parse("1".repeat(40));
const PARENT = commitSchema.parse("2".repeat(40));
/** A file a commit adds, as a test writes it. */
type Written = z.input<typeof planPathSchema>;
const addedAs = (path: Written, blob: z.input<typeof blobSchema>) => ({
  path: planPathSchema.parse(path),
  blob: blobSchema.parse(blob),
});
const added = (path: Written) => addedAs(path, PLAN_BLOB);

/**
 * What `slices` sees on the branch, `Code` finding `found` there, the slice in `state`, and
 * the branch it started on holding `holding`.
 */
const seenIn = async (
  found: BranchStart | null,
  state: SliceState | null,
  holding: readonly PlanPath[],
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
/** The same, of a slice being built, its plan not on the branch it started on. */
const seen = (found: BranchStart | null) => seenIn(found, "building", []);

/** A branch whose first commit adds `files`. */
const began = (...files: readonly ReturnType<typeof addedAs>[]): BranchStart => ({
  kind: "began",
  commit: COMMIT,
  parent: PARENT,
  added: files,
});

describe("slices: a started slice's branch made, changed or merged", () => {
  it("is made when its first commit adds a file at the plan's path, changed or not (Design 8)", async () => {
    // Act, Assert
    expect(await seen(began(addedAs("a.md", "3".repeat(40)), added(PLAN)))).toEqual({
      kind: "made",
      changed: false,
    });
    expect(await seen(began(addedAs(PLAN, "3".repeat(40))))).toEqual({
      kind: "made",
      changed: true,
    });
    expect(await seen(began(added("a.md")))).toEqual({
      kind: "other-plan",
      commit: COMMIT,
      added: [added("a.md")],
    });
  });

  it("is merged when it has no commit of its own and the branch it started on holds the plan (Design 12)", async () => {
    // Act, Assert
    expect(await seenIn({ kind: "empty" }, "building", [planPathSchema.parse(PLAN)])).toEqual({
      kind: "merged",
    });
    expect(await seenIn({ kind: "empty" }, "building", [planPathSchema.parse("other.md")])).toEqual(
      {
        kind: "no-commit",
      },
    );
  });
});

describe("slices: a started slice's branch not as it should be", () => {
  it("says when it isn't made, has no commit, or the branch it starts on is gone", async () => {
    // Act, Assert
    expect(await seen(null)).toEqual({ kind: "not-made" });
    expect(await seen({ kind: "empty" })).toEqual({ kind: "no-commit" });
    expect(await seen({ kind: "onto-missing" })).toEqual({ kind: "onto-missing" });
  });

  it("isn't looked at once the slice has ended, and is for one with no state", async () => {
    // Act, Assert
    expect(await seenIn(null, "landed-on-main", [])).toBeNull();
    expect(await seenIn(null, "dropped", [])).toBeNull();
    expect(await seenIn(null, null, [])).toEqual({ kind: "not-made" });
  });
});
