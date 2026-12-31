import { filePathSchema } from "dalbo-facts";
import type { ChangedSince, FileChanged } from "dalbo-version-control";
import { z } from "zod";
import { onward, readAs } from "#src/answering.ts";
import { asCommitted, type Printed, type Runner } from "#src/runner.ts";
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
/** New, gone, changed, or another kind of thing now, as a link is. A letter that isn't one of these is refused by the schema, and thrown. */
const namedSchema = z.object({ letter: z.enum(["A", "D", "M", "T"]), name: filePathSchema });

/** Between the files' names and the patch. */
const PATCH = "\0\0";

/** By name. One written again with the same words is left out. */
const trackedIn = (said: Printed): readonly FileChanged[] => {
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

const newIn = (said: Printed): readonly FileChanged[] =>
  said
    .split("\0")
    .filter((name) => name !== "")
    .map((name): FileChanged => ({ path: filePathSchema.parse(name), lines: "all" }));

/** One that's no longer kept and is still in the folder is a new file there, and not one gone. */
const allIn = (diff: Printed, others: Printed): readonly FileChanged[] => {
  const all = [...trackedIn(diff), ...newIn(others)];
  return [...new Map(all.map((file) => [file.path, file])).values()];
};

export const gitChangedSince = (runner: Runner): ChangedSince => {
  const { printed } = asCommitted(runner);
  return async (cwd, commit) => {
    const [diff, others] = await Promise.all([
      printed(cwd, null, [...DIFF, commit, "--"]),
      printed(cwd, null, NEW),
    ]);
    return onward(diff, (patch) => readAs(others, (names) => allIn(patch, names)));
  };
};
