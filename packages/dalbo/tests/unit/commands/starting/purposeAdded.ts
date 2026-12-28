import { branchNameSchema, commitSchema, sliceNameSchema } from "dalbo-facts";
import { sliceStartedOnBranchFact } from "dalbo-facts/shared-test";
import type { CommandResult } from "#src/commands/result.ts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { type Fake, seedBoth } from "#tests/helpers/fakeContext.ts";
import { errorOf, plainError } from "#tests/helpers/plainError.ts";
import { asked, DEVALBO, id, IN_REPO, WRITE } from "#tests/helpers/sliceCommands.ts";
import { MAIN_HEAD, starting } from "#tests/helpers/sliceStarting.ts";

/** What the tests of a purpose subslice start from: its parent, slice-001, and the subslice added (slice-003a2a, Design 6). */

const PARENT_BRANCH = branchNameSchema.parse("slice-001-first");
const PARENT_HEAD = commitSchema.parse("b".repeat(40));

type Branches = NonNullable<NonNullable<Parameters<typeof starting>[0]>["branches"]>;

/** slice-001 added, named "first", and not started; `more` branches there beside its own and main. */
const parentAdded = async (more: Branches): Promise<Fake> => {
  const fake = starting({
    branches: { main: MAIN_HEAD, [PARENT_BRANCH]: PARENT_HEAD, ...more },
  });
  await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ name: sliceNameSchema.parse("first") }));
  return fake;
};

/** The same, with its start on `slice-001-first`. */
const withParent = async (more: Branches): Promise<Fake> => {
  const fake = await parentAdded(more);
  seedBoth(fake.rows, sliceStartedOnBranchFact({ sliceBranchName: PARENT_BRANCH }), DEVALBO);
  return fake;
};

/** `slice add --purpose <purpose> --parent slice-001`, a name only when given. */
const addPurpose = (
  fake: Fake,
  fields: Partial<Parameters<typeof asked>[0]>,
): ReturnType<typeof defineSlice> =>
  defineSlice(
    fake.ctx,
    IN_REPO,
    WRITE,
    asked({ parent: id("slice-001"), purpose: "verification", name: null, ...fields }),
  );

/** A refusal's code and message, said plainly. */
const refusalOf = <T>(result: CommandResult<T>): ReturnType<typeof plainError> =>
  plainError(errorOf(result));

export { addPurpose, PARENT_BRANCH, PARENT_HEAD, parentAdded, refusalOf, withParent };
