import type { Inferred } from "dalbo-brands";
import {
  blobSchema,
  type Commit,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
} from "dalbo-facts";
import type { Conflicts, InConflict } from "dalbo-version-control";
import { z } from "zod";
import { commitAt } from "#src/history/commitAt.ts";
import { answerOf, type Printed, printedBy, type Runner } from "#src/runner.ts";
import { movedFrom, type MovedFrom, type Places, placesOf } from "./moves.ts";

/** The files a stopped merge has in conflict, each as git's own list keeps it: as it was, as ours has it, and as theirs (slice-066). */

/** A line of that list: a file's kind, its text's hash, which of the three it is, and its name. */
const LINE = /^(?<kind>\d{3})\d+ (?<hash>[0-9a-f]+) (?<stage>[123])\t(?<file>[\s\S]+)$/u;
const lineSchema = z.object({
  /** A file, a link, or another repo inside this one. Neither of the last two has lines to merge, so either is as a side that hasn't the file. */
  kind: z.enum(["100", "120", "160"]),
  hash: blobSchema,
  stage: z.enum(["1", "2", "3"]),
  file: filePathSchema,
});
type Line = Inferred<typeof lineSchema>;

const LIST = ["ls-files", "-z", "--unmerged", "--full-name", "--", ":(top)"];
const listed = async ({ run }: Runner, cwd: FilePath): Promise<readonly Line[]> => {
  const { args, result } = await run(cwd, null, LIST);
  return printedBy(args, result)
    .split("\0")
    .filter((line) => line !== "")
    .map((line) => lineSchema.parse(LINE.exec(line)?.groups));
};

const MOVES = ["diff-tree", "-r", "-z", "-M", "--diff-filter=R", "--name-status", "--no-relative"];
/** A side's own moves since the two parted; none where they never met. */
const movesSince =
  ({ run }: Runner, cwd: FilePath, parted: Printed | null) =>
  async (side: Commit): Promise<MovedFrom> => {
    if (parted === null) return new Map();
    const { args, result } = await run(cwd, null, [...MOVES, parted, side]);
    return movedFrom(printedBy(args, result));
  };

const textOf = async (
  { run }: Runner,
  cwd: FilePath,
  line: Line | undefined,
): Promise<FileText | null> => {
  if (line?.kind !== "100") return null;
  const { args, result } = await run(cwd, null, ["cat-file", "blob", line.hash]);
  return fileTextSchema.parse(printedBy(args, result));
};

type Versions = InConflict["versions"];
/** The three, each under the name it has there; null where any of them has no text. */
const versionsAt = (at: Places, texts: readonly (FileText | null)[]): Versions => {
  const [base, ours, theirs] = texts;
  if (typeof base !== "string" || typeof ours !== "string" || typeof theirs !== "string")
    return null;
  return {
    base: { path: at.base, text: base },
    ours: { path: at.ours, text: ours },
    theirs: { path: at.theirs, text: theirs },
  };
};

const textsOf = (
  runner: Runner,
  cwd: FilePath,
  lines: readonly Line[],
): Promise<readonly (FileText | null)[]> =>
  Promise.all(
    lineSchema.shape.stage.options.map((stage) => {
      const line = lines.find((each) => each.stage === stage);
      return textOf(runner, cwd, line);
    }),
  );

const merging = async (
  runner: Runner,
  cwd: FilePath,
  sides: Readonly<Record<"ours" | "theirs", Commit>>,
): Promise<readonly InConflict[]> => {
  const { args, result } = await runner.run(cwd, null, ["merge-base", sides.ours, sides.theirs]);
  const movesTo = movesSince(runner, cwd, answerOf(args, result));
  const [lines, ours, theirs] = await Promise.all([
    listed(runner, cwd),
    movesTo(sides.ours),
    movesTo(sides.theirs),
  ]);
  return Promise.all(
    [...Map.groupBy(lines, ({ file }) => file)].map(async ([file, its]) => {
      const texts = await textsOf(runner, cwd, its);
      return { file, versions: versionsAt(placesOf(file, ours, theirs), texts) };
    }),
  );
};

const stopped = async (runner: Runner, cwd: FilePath): ReturnType<Conflicts["inConflict"]> => {
  const [ours, theirs] = await Promise.all([
    commitAt(runner, cwd, "HEAD"),
    commitAt(runner, cwd, "MERGE_HEAD"),
  ]);
  return ours === null || theirs === null ? null : merging(runner, cwd, { ours, theirs });
};

export const inConflict =
  (runner: Runner): Conflicts["inConflict"] =>
  (cwd) =>
    stopped(runner, cwd);
