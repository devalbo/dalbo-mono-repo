import { type CheckCount, countsInOrder, countsOf } from "dalbo-brands";
import type { NotOnceQuick } from "#src/quick/quick.contract.ts";
import type { GuaranteesNotTried } from "#src/tags/guarantees.contract.ts";
import {
  type TagFault,
  type TagsReport,
  type TestPlace,
  testPlaceSchema,
} from "#src/tags/tags.contract.ts";
import type { DeadCodeDaily } from "#src/daily/deadCode/deadCode.contract.ts";
import type { LandingTests } from "#src/daily/testsKept/testsKept.contract.ts";

/**
 * What each checker that has a shape of its own found, in the one they all share (slice-023h, Designs 5 and 13). None of them has an
 * approved list, so nothing counted here needs a row in one.
 */

const NO_LIST = { needsApproval: false };

/** Each kind in each file, those a test alone uses by themselves: `export`, `production/export`. */
export const deadCodeCounts = ({ found }: Pick<DeadCodeDaily, "found">): readonly CheckCount[] =>
  countsOf(
    found.map(({ kind, file, foundBy }) => ({
      of: foundBy === "everything" ? kind : `${foundBy}/${kind}`,
      in: file,
    })),
    false,
  );

/** Each level and first run in each package: `unit/check+`. */
export const testsKeptCounts = ({ counts }: Pick<LandingTests, "counts">): readonly CheckCount[] =>
  countsInOrder(
    counts.map(({ place, type, runs, many }) => ({
      of: `${type}/${runs}`,
      in: place,
      many,
      ...NO_LIST,
    })),
  );

const FEATURES = "docs/dalbo/features";
const PLACES: Readonly<Record<TestPlace, CheckCount["in"] | typeof FEATURES | "packages">> = {
  features: FEATURES,
  tests: "packages",
  "shared-test": "packages",
};
/** What has no file or line of its own: a command with other than one scenario for `pnpm quick`, and a guarantee that no scenario tries. */
interface SaidByName {
  readonly notOnce: ReturnType<NotOnceQuick>;
  readonly notTried: ReturnType<GuaranteesNotTried>;
}
/** Each fault by its code, in its file; a place that gave nothing; and each command and guarantee said by its name. */
export const testTagsCounts = (
  faults: readonly Pick<TagFault, "code" | "file">[],
  read: ReturnType<TagsReport>["read"],
  { notOnce, notTried }: SaidByName,
): readonly CheckCount[] =>
  countsOf(
    [
      ...faults.map(({ code, file }) => ({ of: code, in: file })),
      ...testPlaceSchema.options
        .filter((place) => Number(read[place]) === 0)
        .map((place) => ({ of: `nothing-read/${place}`, in: PLACES[place] })),
      ...notOnce.map(({ at }) => ({ of: "not-one-quick-scenario", in: at[0]?.file ?? FEATURES })),
      ...notTried.map(() => ({ of: "guarantee-not-tried", in: PLACES.tests })),
    ],
    false,
  );
