import { filePathSchema } from "dalbo-facts";
import type { ChangedSince, FileChanged } from "dalbo-version-control";
import { z } from "zod";
import { asCommitted, printedBy, type Runner } from "#src/runner.ts";
import { headingOf, linesByHeading } from "./patch.ts";

/**
 * What has changed since a commit, committed or not (slice-066). **With `diff.autoRefreshIndex` off:** on, a look writes git's own list of
 * what it keeps, with `--no-optional-locks` too. Off, git also names each file that was only written again with the same words, and shows
 * no patch for it, so what's in the patch is what has changed.
 */

const DIFF = [
  "--no-optional-locks",
  "-c",
  "diff.autoRefreshIndex=false",
  "-c",
  "core.quotepath=off",
  "diff",
  "--patch-with-raw",
  "-z",
  "--unified=0",
  "--inter-hunk-context=0",
  "--no-color",
  "--no-ext-diff",
  "--no-textconv",
  "--no-renames",
  "--no-relative",
  "--ignore-submodules=none",
  "--submodule=short",
  "--src-prefix=a/",
  "--dst-prefix=b/",
];
const NEW = [
  "--no-optional-locks",
  "ls-files",
  "-z",
  "--others",
  "--exclude-standard",
  "--full-name",
  "--",
  ":(top)",
];

/** Each file git names, and the letter for how it stands: `:<modes and hashes> M`, a NUL, its name, a NUL. */
const NAMED = /:[^\0]* (?<letter>[A-Z])\0(?<name>[^\0]+)\0/gu;
/** New, gone, changed, or another kind of thing now, as a link is. A letter that isn't one of these is a throw. */
const namedSchema = z.object({ letter: z.enum(["A", "D", "M", "T"]), name: filePathSchema });

/** Between the files' names and the patch. */
const PATCH = "\0\0";

/** By name. One written again with the same words is left out. */
const trackedIn = (said: ReturnType<typeof printedBy>): readonly FileChanged[] => {
  const end = said.indexOf(PATCH);
  const lines = linesByHeading(said.slice(end + PATCH.length));
  return [...said.slice(0, end + 1).matchAll(NAMED)].flatMap(
    ({ groups }): readonly FileChanged[] => {
      const { letter, name: path } = namedSchema.parse(groups);
      if (letter === "D") return [{ path, lines: "gone" }];
      const found = lines.get(headingOf(path));
      if (found === undefined) return [];
      return [{ path, lines: letter === "M" && found.length > 0 ? found : "all" }];
    },
  );
};

export const gitChangedSince = (runner: Runner): ChangedSince => {
  const { run } = asCommitted(runner);
  return async (cwd, commit) => {
    const [diff, others] = await Promise.all([
      run(cwd, null, [...DIFF, commit, "--"]),
      run(cwd, null, NEW),
    ]);
    const added = printedBy(others.args, others.result)
      .split("\0")
      .filter((name) => name !== "")
      .map((name): FileChanged => ({ path: filePathSchema.parse(name), lines: "all" }));
    // One that's no longer kept and is still in the folder is a new file there, and not one gone.
    const all = [...trackedIn(printedBy(diff.args, diff.result)), ...added];
    return [...new Map(all.map((file) => [file.path, file])).values()];
  };
};
