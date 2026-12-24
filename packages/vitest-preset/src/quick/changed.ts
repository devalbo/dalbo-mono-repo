import { type ChangedFile, changedFileSchema } from "./quick.contract.ts";

/** What git says has changed, as files and their lines (slice-031g). */

const STARTS = /^diff --git /u;
const NAMED = /^\+\+\+ b\/(?<path>.*?)\t?$/u;
const HUNK = /^@@ -\d+(?:,(?<gone>\d+))? \+(?<at>\d+)(?:,(?<come>\d+))? @@/u;

/** A hunk's lines as the file is now. One that only takes away has none: those on either side of it. */
const linesAt = (at: number, come: number): readonly number[] =>
  come === 0
    ? [Math.max(at, 1), at + 1]
    : Array.from({ length: come }, (_none, index) => at + index);

/** By file, from `git diff --unified=0`. A hunk's own lines are passed over by its counts, so one like a heading isn't taken for one. */
const linesIn = (diff: string): ReadonlyMap<string, readonly number[]> => {
  const found = new Map<string, readonly number[]>();
  let path = "";
  let within = 0;
  for (const line of diff.split("\n")) {
    if (within > 0 && /^[-+]/u.test(line)) {
      within -= 1;
    } else if (STARTS.test(line)) {
      path = "";
    } else {
      path = NAMED.exec(line)?.groups?.["path"] ?? path;
      const hunk = HUNK.exec(line)?.groups;
      if (hunk !== undefined) {
        const come = Number(hunk["come"] ?? 1);
        within = Number(hunk["gone"] ?? 1) + come;
        found.set(path, [...(found.get(path) ?? []), ...linesAt(Number(hunk["at"]), come)]);
      }
    }
  }
  return found;
};

/**
 * `status` is `git diff --name-status --no-renames -z`, `untracked` `git ls-files --others -z`. A file whose lines can't be
 * found, one that isn't text or has a name git quotes, has changed in all of them.
 */
export const changedIn = (
  status: string,
  untracked: string,
  diff: string,
): readonly ChangedFile[] => {
  const lines = linesIn(diff);
  const words = status.split("\0");
  const tracked = words.flatMap((letter, index) => {
    const path = words[index + 1];
    if (index % 2 === 1 || path === undefined) return [];
    if (letter === "D") return [{ path, lines: "deleted" }];
    return [{ path, lines: letter === "A" ? "all" : (lines.get(path) ?? "all") }];
  });
  const added = untracked
    .split("\0")
    .flatMap((path) => (path === "" ? [] : [{ path, lines: "all" }]));
  return [...tracked, ...added].map((file) => changedFileSchema.parse(file));
};
