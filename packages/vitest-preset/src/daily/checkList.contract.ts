import { defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import type {
  CheckCommand,
  CheckCommandWord,
  CheckRow,
  Thoroughness,
} from "./checkWords.contract.ts";

/**
 * slice-047a: every check of dalbo's own code, in one list: what it's for, and which commands run it (devalbo, 2026-12-24: "yes, avoid
 * duplicate definitions with the check"). By cl-albo1, 2026-12-26. In `packages/vitest-preset/src/daily/`. `DEV_CHECK_TYPES`,
 * `DAILY_KINDS`, `DAILY_TASKS`, `QUICK_TASKS` and the two lists in `package.json` are read from it, and written nowhere.
 *
 * What a check runs, and on which files, stays in moon's files; a test holds the two to each other by name, as it does today.
 */

const EVERY: CheckRow["runs"] = ["check", "check:all", "quick"];
// distinct set: the commands a row is run by, where MoonStartOf's are the two it can start.
const FULL: CheckRow["runs"] = ["check", "check:all"];

/** How thorough each command is, by the risk it accepts (devalbo, 2026-12-26: "what level of risk is acceptable when transitioning between process stages?"). */
export const THOROUGHNESS: Readonly<Record<CheckCommandWord, Thoroughness>> = {
  quick: { before: "the next edit", stillAtRisk: "a break somewhere unlikely" },
  check: { before: "review", stillAtRisk: "stores that differ, and a pass kept in the cache" },
  "check:all": { before: "main", stillAtRisk: "what shows once in many tries" },
  daily: { before: "the next day", stillAtRisk: "what no test covers" },
  stress: { before: "nothing: by hand", stillAtRisk: "all that isn't many dalbos at once" },
};

/** The list. Its order is the order the commands name them in. */
export const CHECK_LIST = [
  {
    name: "typecheck",
    for: "the types agree",
    underReview: "source-code",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "lint",
    for: "the style guide's rules, by oxlint",
    underReview: "source-code",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "coverage",
    for: "the unit tests pass, and reach every line",
    underReview: "running-program",
    heldTo: "fixed-rule",
    runs: [...FULL, { daily: "unit" }],
  },
  {
    name: "integration",
    for: "the real commands do what they say",
    underReview: "running-program",
    heldTo: "fixed-rule",
    runs: [...FULL, { daily: "integration" }],
  },
  {
    name: "property",
    for: "what must always hold does, on made-up input",
    underReview: "running-program",
    heldTo: "fixed-rule",
    runs: [...FULL, { daily: "property" }],
  },
  {
    name: "seams",
    for: "the parts fit where they meet",
    underReview: "running-program",
    heldTo: "fixed-rule",
    runs: [...FULL, { daily: "seams" }],
  },
  {
    name: "scenarios",
    for: "each feature file's scenarios pass",
    underReview: "running-program",
    heldTo: "fixed-rule",
    runs: ["check"],
  },
  {
    name: "scenarios-whole",
    for: "the same, on every store each could differ on",
    underReview: "running-program",
    heldTo: "fixed-rule",
    runs: ["check:all", { daily: "scenarios" }],
  },
  {
    name: "exclusions",
    for: "no file is left out of coverage unapproved",
    underReview: "test-suite",
    heldTo: "approved-list",
    runs: EVERY,
  },
  {
    name: "format",
    for: "every file is formatted",
    underReview: "whole-repo",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "sizes",
    for: "no folder has too much in it",
    underReview: "package-and-folder-layout",
    heldTo: "approved-list",
    runs: EVERY,
  },
  {
    name: "limits",
    for: "no package loosens a limit unapproved",
    underReview: "package-and-folder-layout",
    heldTo: "approved-list",
    runs: EVERY,
  },
  {
    name: "package-rules",
    for: "each package uses only the packages it may",
    underReview: "package-and-folder-layout",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "test-tags",
    for: "every test says when it runs",
    underReview: "test-suite",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "naked-types",
    for: "no plain string or number as a type",
    underReview: "source-code",
    heldTo: "approved-list",
    runs: EVERY,
  },
  {
    name: "code-smells",
    for: "no package has more smells than it had",
    underReview: "source-code",
    heldTo: "approved-list",
    runs: EVERY,
  },
  {
    name: "doc-links",
    for: "each link in the docs goes somewhere",
    underReview: "whole-repo",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "closed-sets-spelled-once",
    for: "each closed set is written out once",
    underReview: "source-code",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "config-by-convention",
    for: "each package is set up as the others are",
    underReview: "package-and-folder-layout",
    heldTo: "approved-list",
    runs: EVERY,
  },
  {
    name: "brand-names",
    for: "no two brands have one name",
    underReview: "source-code",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "tests-load",
    for: "the tests no check runs can still be loaded",
    underReview: "test-suite",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "switched-off-checks",
    for: "no check is switched off unapproved",
    underReview: "source-code",
    heldTo: "approved-list",
    runs: EVERY,
  },
  {
    name: "commit-messages",
    for: "each commit's message is one line",
    underReview: "change-itself",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "secrets-scan",
    for: "nothing secret is about to be committed",
    underReview: "whole-repo",
    heldTo: "approved-list",
    runs: EVERY,
  },
  {
    name: "stress",
    for: "many dalbos at once lose nothing",
    underReview: "running-program",
    heldTo: "fixed-rule",
    runs: [{ daily: "stress" }, "stress"],
  },
  {
    name: "one-way-to-home",
    for: "the shared dalbo folder is reached by its own package alone",
    underReview: "source-code",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "vitest-configs-by-preset",
    for: "every Vitest config is made by the preset",
    underReview: "test-suite",
    heldTo: "fixed-rule",
    runs: EVERY,
  },
  {
    name: "contract",
    for: "whether what a package offers has changed",
    underReview: "package-and-folder-layout",
    heldTo: "fixed-rule",
    runs: ["quick"],
  },
  {
    name: "quick-unit",
    for: "the unit tests a change could break",
    underReview: "running-program",
    heldTo: "fixed-rule",
    runs: ["quick"],
  },
  {
    name: "scenarios-quick",
    for: "each command's ordinary scenario",
    underReview: "running-program",
    heldTo: "fixed-rule",
    runs: ["quick"],
  },
] as const satisfies readonly CheckRow[];

/** One of them; a name from outside, moon's or `dev-checks.json`'s, is parsed by this. In place of slice-038a's, whose words it was. */
export const devCheckTypeSchema = defaultBranded(
  "DevCheckType",
  z.enum(CHECK_LIST.map(({ name }) => name)),
).schema();
export type DevCheckType = Inferred<typeof devCheckTypeSchema>;

/** The checks a command runs, in the list's order. */
export type ChecksOf = (command: CheckCommand) => readonly DevCheckType[];

/** A word given to moon, or typed after `pnpm check` and passed on to it. */
export const moonWordSchema = defaultBranded("MoonStartWord", z.string().min(1)).schema();

/** Ours, and never passed on: `pnpm check:all --cached` takes what already passed from moon's cache, as a lander does. */
export const CACHED = "--cached";

/**
 * How `pnpm check` or `pnpm check:all` starts moon: today's words, with what was typed after them last. `CACHED` typed after `check:all`
 * leaves out `--force`; after `check`, which has no `--force`, it's refused.
 */
export type MoonStartOf = (
  command: "check" | "check:all",
  typed: readonly Inferred<typeof moonWordSchema>[],
) =>
  | {
      readonly is: "start";
      readonly words: readonly Inferred<typeof moonWordSchema>[];
      /** `whole` for `check:all`, cached or not; `check` leaves the environment as it was. */
      readonly testRun: "whole" | null;
    }
  | { readonly is: "refused"; readonly why: ShownWords };
