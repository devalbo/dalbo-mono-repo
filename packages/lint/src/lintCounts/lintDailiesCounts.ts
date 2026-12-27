import { type CheckCount, countsInOrder } from "dalbo-brands";
import type { DailyLintCounts } from "./lintCounts.contract.ts";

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
