import type { CheckReport } from "dalbo-limits";
import { type Argv, askedOf } from "./asked.ts";

/**
 * One command lowers both lists (slice-023b1, Design 3): `--today`, asked of code-smells, is asked of lint-counts after it. Each is raised by
 * its own program alone, so words that approve a rise in one never let one by in the other.
 */
export const bothLowered = (
  argv: Argv,
  run: Readonly<Record<"smells" | "lint", () => CheckReport>>,
): CheckReport => {
  const asked = askedOf(argv);
  const smells = run.smells();
  if (asked === null || !asked.today || asked.approvedBy !== null) return smells;
  const lint = run.lint();
  return {
    exit: smells.exit > lint.exit ? smells.exit : lint.exit,
    lines: [...smells.lines, ...lint.lines],
    counts: smells.counts,
  };
};
