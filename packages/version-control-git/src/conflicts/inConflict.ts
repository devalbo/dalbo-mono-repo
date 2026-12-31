import type { Inferred } from "dalbo-brands";
import {
  blobSchema,
  type Commit,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
} from "dalbo-facts";
import type { Answer, Conflicts, InConflict } from "dalbo-version-control";
import { z } from "zod";
import { allOf, answered, onward, readAs } from "#src/answering.ts";
import { commitAt } from "#src/history/commitAt.ts";
import { answerOf, type Printed, type Runner } from "#src/runner.ts";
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
const listed = async ({ printed }: Runner, cwd: FilePath): Promise<Answer<readonly Line[]>> => {
  const list = await printed(cwd, null, LIST);
  return readAs(list, (said) =>
    said
      .split("\0")
      .filter((line) => line !== "")
      .map((line) => lineSchema.parse(LINE.exec(line)?.groups)),
  );
};

const MOVES = ["diff-tree", "-r", "-z", "-M", "--diff-filter=R", "--name-status", "--no-relative"];
/** A side's own moves since the two parted; none where they never met. */
const movesSince =
  ({ printed }: Runner, cwd: FilePath, parted: Printed | null) =>
  async (side: Commit): Promise<Answer<MovedFrom>> => {
    if (parted === null) return answered(new Map());
    const moves = await printed(cwd, null, [...MOVES, parted, side]);
    return readAs(moves, movedFrom);
  };

const textOf = async (
  { printed }: Runner,
  cwd: FilePath,
  line: Line | undefined,
): Promise<Answer<FileText | null>> => {
  if (line?.kind !== "100") return answered(null);
  const text = await printed(cwd, null, ["cat-file", "blob", line.hash]);
  return readAs(text, (said) => fileTextSchema.parse(said));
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

const textsOf = async (
  runner: Runner,
  cwd: FilePath,
  lines: readonly Line[],
): Promise<Answer<readonly (FileText | null)[]>> => {
  const texts = await Promise.all(
    lineSchema.shape.stage.options.map((stage) => {
      const line = lines.find((each) => each.stage === stage);
      return textOf(runner, cwd, line);
    }),
  );
  return allOf(texts);
};

interface Sides {
  readonly ours: Commit;
  readonly theirs: Commit;
}
/** Each side's own moves. */
type Moves = Readonly<Record<keyof Sides, MovedFrom>>;
const movesOf = async (
  runner: Runner,
  cwd: FilePath,
  { ours, theirs }: Sides,
): Promise<Answer<Moves>> => {
  const asked = await runner.run(cwd, null, ["merge-base", ours, theirs]);
  const parted = onward(asked, answerOf);
  if (parted.is === "failed") return parted;
  const movesTo = movesSince(runner, cwd, parted.answer);
  const [inOurs, inTheirs] = await Promise.all([movesTo(ours), movesTo(theirs)]);
  return onward(inOurs, (its) =>
    readAs(inTheirs, (others): Moves => ({ ours: its, theirs: others })),
  );
};

const merging = async (
  runner: Runner,
  cwd: FilePath,
  sides: Sides,
): Promise<Answer<readonly InConflict[]>> => {
  const [lines, moves] = await Promise.all([listed(runner, cwd), movesOf(runner, cwd, sides)]);
  if (lines.is === "failed") return lines;
  if (moves.is === "failed") return moves;
  const { ours, theirs } = moves.answer;
  const files = await Promise.all(
    [...Map.groupBy(lines.answer, ({ file }) => file)].map(async ([file, its]) => {
      const texts = await textsOf(runner, cwd, its);
      return readAs(texts, (each) => ({
        file,
        versions: versionsAt(placesOf(file, ours, theirs), each),
      }));
    }),
  );
  return allOf(files);
};

export const inConflict =
  (runner: Runner): Conflicts["inConflict"] =>
  async (cwd) => {
    const [ours, theirs] = await Promise.all([
      commitAt(runner, cwd, "HEAD"),
      commitAt(runner, cwd, "MERGE_HEAD"),
    ]);
    if (ours.is === "failed") return ours;
    if (theirs.is === "failed") return theirs;
    return ours.answer === null || theirs.answer === null
      ? answered(null)
      : merging(runner, cwd, { ours: ours.answer, theirs: theirs.answer });
  };
