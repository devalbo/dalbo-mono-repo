import { filePathSchema } from "dalbo-facts";
import type { ChangedAsked, WorkingFolder } from "dalbo-version-control";
import { readAs } from "#src/answering.ts";
import type { Runner } from "#src/runner.ts";

/**
 * Which files aren't as committed, asked in one way (slice-066, Design 9): with no lock taken, every new file named and a moved one
 * as both its names, whatever a person's own settings say.
 */

const STATUS = [
  "--no-optional-locks",
  "status",
  "--porcelain=v1",
  "-z",
  "--untracked-files=all",
  "--no-renames",
  "--ignore-submodules=none",
];

/** Each path as it's written, from the top: `[id].ts` is a pattern to git otherwise. */
const pathsOf = ({ within, but }: ChangedAsked) => [
  ...(within.length === 0 ? [":(top)"] : within.map((path) => `:(top,literal)${path}`)),
  ...but.map((path) => `:(top,literal,exclude)${path}`),
];

/** What's before a file's name: two letters for how it stands, and a space. */
const MARKS = "XY ".length;

export const changedIn =
  ({ printed }: Runner): WorkingFolder["changed"] =>
  async (cwd, asked) => {
    const ignored = asked.ignoredToo ? ["--ignored"] : [];
    const listed = await printed(cwd, null, [...STATUS, ...ignored, "--", ...pathsOf(asked)]);
    return readAs(listed, (said) =>
      said
        .split("\0")
        .filter((line) => line !== "")
        .map((line) => filePathSchema.parse(line.slice(MARKS))),
    );
  };
