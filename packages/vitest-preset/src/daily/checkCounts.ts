import { type CheckCount, countsInOrder, countsOf } from "dalbo-brands";
import type { NotOnceQuick } from "#src/quick/quick.contract.ts";
import {
  type TagFault,
  type TagsReport,
  type TestPlace,
  testPlaceSchema,
} from "#src/tags/tags.contract.ts";
import type { DeadCodeDaily } from "#src/daily/deadCode/deadCode.contract.ts";
import type { DailyLintCounts } from "#src/daily/lintCounts/lintCounts.contract.ts";
import type { LandingTests } from "#src/daily/testsKept/testsKept.contract.ts";

/**
 * What each checker that has a shape of its own found, in the one they all share (slice-023h, Designs 5 and 13). None of them has an
 * approved list, so nothing counted here needs a row in one.
 */

const NO_LIST = { needsApproval: false };

/** Each design rule in each folder; the layout rules together, at the root, as their one number is. */
export const lintDailiesCounts = ({
  design,
  layoutTotal,
}: Pick<DailyLintCounts, "design" | "layoutTotal">): readonly CheckCount[] =>
  countsInOrder([
    ...Object.entries(design).flatMap(([rule, folders]) =>
      Object.entries(folders).map(([folder, many]) => ({
        of: rule,
        in: `packages/${folder}`,
        many,
        ...NO_LIST,
      })),
    ),
    ...(layoutTotal === 0 ? [] : [{ of: "layout", in: ".", many: layoutTotal, ...NO_LIST }]),
  ]);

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
/** Each fault by its code, in its file; a place that gave nothing; and each command with other than one scenario for `pnpm quick`. */
export const testTagsCounts = (
  faults: readonly Pick<TagFault, "code" | "file">[],
  read: ReturnType<TagsReport>["read"],
  notOnce: ReturnType<NotOnceQuick>,
): readonly CheckCount[] =>
  countsOf(
    [
      ...faults.map(({ code, file }) => ({ of: code, in: file })),
      ...testPlaceSchema.options
        .filter((place) => Number(read[place]) === 0)
        .map((place) => ({ of: `nothing-read/${place}`, in: PLACES[place] })),
      ...notOnce.map(({ at }) => ({ of: "not-one-quick-scenario", in: at[0]?.file ?? FEATURES })),
    ],
    false,
  );
