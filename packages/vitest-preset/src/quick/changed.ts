import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type ChangedFile,
  changedFileSchema,
  type ChangedPath,
  changedPathSchema,
  type FileText,
  lineSchema,
} from "./quick.contract.ts";

/** What git says has changed, as files and their lines (slice-031g). */

const STARTS = /^diff --git /u;
const NAMED = /^\+\+\+ b\/(?<path>.*?)\t?$/u;
const HUNK = /^@@ -\d+(?:,(?<gone>\d+))? \+(?<at>\d+)(?:,(?<come>\d+))? @@/u;

/** A hunk's counts: how many lines go, where those that come are, and how many. One is meant where a count is left out. */
const countSchema = defaultBranded("LineCount", z.coerce.number().int().nonnegative()).schema();
const hunkSchema = z.object({
  gone: countSchema.default(countSchema.parse(1)),
  at: countSchema,
  come: countSchema.default(countSchema.parse(1)),
});
type Hunk = Inferred<typeof hunkSchema>;
type Lines = readonly Inferred<typeof lineSchema>[];

/** A hunk's lines as the file is now. One that only takes away has none: those on either side of it. */
const linesAt = (at: Hunk["at"], come: Hunk["come"]): Lines =>
  (come === 0
    ? [Math.max(at, 1), at + 1]
    : Array.from({ length: come }, (_none, index) => at + index)
  ).map((line) => lineSchema.parse(line));

/** By file, from `git diff --unified=0`. A hunk's own lines are passed over by its counts, so one like a heading isn't taken for one. */
const linesIn = (diff: FileText): ReadonlyMap<ChangedPath, Lines> => {
  const found = new Map<ChangedPath, Lines>();
  let path: ChangedPath | null = null;
  let within = 0;
  for (const line of diff.split("\n")) {
    if (within > 0 && /^[-+]/u.test(line)) {
      within -= 1;
    } else if (STARTS.test(line)) {
      path = null;
    } else {
      path = changedPathSchema.safeParse(NAMED.exec(line)?.groups?.["path"]).data ?? path;
      const hunk = hunkSchema.safeParse(HUNK.exec(line)?.groups).data;
      if (hunk !== undefined) {
        within = hunk.gone + hunk.come;
        // A file taken away whole has no name after, and its lines aren't asked for.
        if (path !== null) {
          found.set(path, [...(found.get(path) ?? []), ...linesAt(hunk.at, hunk.come)]);
        }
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
  status: FileText,
  untracked: FileText,
  diff: FileText,
): readonly ChangedFile[] => {
  const lines = linesIn(diff);
  const words = status.split("\0");
  const tracked = words.flatMap((letter, index) => {
    const path = changedPathSchema.safeParse(words[index + 1]).data;
    if (index % 2 === 1 || path === undefined) return [];
    if (letter === "D") return [{ path, lines: "deleted" }];
    return [{ path, lines: letter === "A" ? "all" : (lines.get(path) ?? "all") }];
  });
  const added = untracked
    .split("\0")
    .flatMap((path) => (path === "" ? [] : [{ path, lines: "all" }]));
  return [...tracked, ...added].map((file) => changedFileSchema.parse(file));
};
