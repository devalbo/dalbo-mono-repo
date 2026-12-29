import {
  ABOVE_ROWS,
  approvalGivenSchema,
  defaultBranded,
  type DeepReadonly,
  type FreeText,
  type Inferred,
  nonEmptyFreeText,
} from "dalbo-brands";
import { z } from "zod";
import { type RepoPath, repoPathSchema } from "#src/report.ts";

/**
 * An approved list of files, read (slice-038b, Design 5; shared since slice-066): each file's count, which only goes down, and why where it
 * has to have them for good. Refused whole, by throwing, where it isn't as it should be.
 */

/** How many a listed file has: never none, which would hide nothing and stay. */
export const filedCountSchema = defaultBranded("FiledCount", z.int().positive()).schema();
export const filedTextSchema = defaultBranded("FiledListText", z.string()).schema();
export type FiledText = Inferred<typeof filedTextSchema>;
/** Each file and its count, and why where it has to have them: those only go down too. */
export interface FiledRow {
  readonly file: RepoPath;
  readonly most: Inferred<typeof filedCountSchema>;
  readonly forGood: FreeText | null;
}

const listSchema = z.strictObject({
  ...ABOVE_ROWS,
  rows: z.array(
    z.strictObject({
      file: repoPathSchema,
      most: filedCountSchema,
      approvedBy: approvalGivenSchema.optional(),
    }),
  ),
  forGood: z.array(
    z.strictObject({
      file: repoPathSchema,
      why: nonEmptyFreeText("why the file has to have them"),
      approvedBy: approvalGivenSchema,
    }),
  ),
});

/** What a row, and one for good, is of. */
interface Filed {
  readonly file: RepoPath;
}
/** Each that's there more than once. */
const twiceIn = (rows: readonly Filed[]): readonly RepoPath[] =>
  rows.map(({ file }) => file).filter((file, at, files) => files.indexOf(file) !== at);

const readIn = (listFile: RepoPath, text: FiledText): ReturnType<typeof listSchema.safeParse> => {
  try {
    return listSchema.safeParse(JSON.parse(text));
  } catch {
    throw new Error(`${listFile}: not JSON`);
  }
};

/** A list as far as each row's file, to name a row that's wrong. */
const filedSchema = z.looseObject({
  rows: z.array(z.looseObject({ file: repoPathSchema })).default([]),
  forGood: z.array(z.looseObject({ file: repoPathSchema })).default([]),
});

/** What's wrong in a list, a row's by its file. */
type Issues = readonly DeepReadonly<Pick<z.core.$ZodIssue, "path" | "message">>[];
const wrongIn = (text: FiledText, issues: Issues) => {
  const filed = filedSchema.safeParse(JSON.parse(text)).data;
  return issues.map(({ path, message }) => {
    const rows = path[0] === "forGood" ? filed?.forGood : filed?.rows;
    const at = rows?.filter((_, index) => index === path[1]).map(({ file }) => file) ?? [];
    return [...path, ...at, message].join(" ");
  });
};

export const filedRowsIn = (listFile: RepoPath, text: FiledText): readonly FiledRow[] => {
  const read = readIn(listFile, text);
  if (!read.success)
    throw new Error(
      `${listFile}: not as it should be: ${wrongIn(text, read.error.issues).join("; ")}`,
    );
  const { rows, forGood } = read.data;
  const twice = [...twiceIn(rows), ...twiceIn(forGood)];
  if (twice.length > 0)
    throw new Error(`${listFile}: listed twice, where each is once: ${twice.join(", ")}`);
  const whys = new Map(forGood.map(({ file, why }) => [file, why]));
  const uncounted = forGood.filter(({ file }) => !rows.some((row) => row.file === file));
  if (uncounted.length > 0)
    throw new Error(
      `${listFile}: for good, and not in rows: ${uncounted.map(({ file }) => file).join(", ")}`,
    );
  return rows.map(({ file, most }) => ({ file, most, forGood: whys.get(file) ?? null }));
};
