import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type ChangedFile,
  changedFileSchema,
  type ChangedPath,
  changedPathSchema,
  type FileText,
  fileTextSchema,
  lineSchema,
} from "./quick.contract.ts";

/** What git says has changed, as files and their lines (slice-031g). */

const STARTS = "diff --git ";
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

/** Where a line leaves the reading: the file it's in, how many of a hunk's own lines are still to come, and the hunk it begins. */
interface At {
  readonly path: ChangedPath | null;
  readonly within: Hunk["gone"];
  readonly hunk: Hunk | null;
}
const START: At = { path: null, within: countSchema.parse(0), hunk: null };
const pathNamedIn = (line: FileText) =>
  changedPathSchema.safeParse(NAMED.exec(line)?.groups?.path).data;
/** A hunk's own lines are passed over by its counts, so one like a heading isn't taken for one. */
const after = (at: At, line: FileText): At => {
  if (at.within > 0 && /^[-+]/u.test(line))
    return { ...at, within: countSchema.parse(at.within - 1), hunk: null };
  if (line.startsWith(STARTS)) return { ...at, path: null, hunk: null };
  const path = pathNamedIn(line) ?? at.path;
  const hunk = hunkSchema.safeParse(HUNK.exec(line)?.groups).data;
  return hunk === undefined
    ? { ...at, path, hunk: null }
    : { path, within: countSchema.parse(hunk.gone + hunk.come), hunk };
};

/** By file, from `git diff --unified=0`. */
const linesIn = (diff: FileText): ReadonlyMap<ChangedPath, Lines> => {
  const found = new Map<ChangedPath, Lines>();
  diff.split("\n").reduce((at, line) => {
    const now = after(at, fileTextSchema.parse(line));
    // A file taken away whole has no name after, and its lines aren't asked for.
    if (now.hunk !== null && now.path !== null)
      found.set(now.path, [...(found.get(now.path) ?? []), ...linesAt(now.hunk.at, now.hunk.come)]);
    return now;
  }, START);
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
