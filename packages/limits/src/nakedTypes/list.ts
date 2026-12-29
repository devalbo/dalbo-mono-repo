import { ABOVE_ROWS, approvalGivenSchema, type DeepReadonly, nonEmptyFreeText } from "dalbo-brands";
import { z } from "zod";
import { type RepoPath, repoPathSchema } from "#src/report.ts";
import { type ListText, nakedCountSchema, type NakedListIn } from "./naked.contract.ts";

/** naked-types.approved.json, read (slice-038b, Design 5): each file's count, and why where it has to have them. */

export const LIST_FILE = repoPathSchema.parse("naked-types.approved.json");

const listSchema = z.strictObject({
  ...ABOVE_ROWS,
  rows: z.array(
    z.strictObject({
      file: repoPathSchema,
      most: nakedCountSchema,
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

const readIn = (text: ListText): ReturnType<typeof listSchema.safeParse> => {
  try {
    return listSchema.safeParse(JSON.parse(text));
  } catch {
    throw new Error(`${LIST_FILE}: not JSON`);
  }
};

/** A list as far as each row's file, to name a row that's wrong. */
const filedSchema = z.looseObject({
  rows: z.array(z.looseObject({ file: repoPathSchema })).default([]),
  forGood: z.array(z.looseObject({ file: repoPathSchema })).default([]),
});

/** What's wrong in a list, a row's by its file. */
type Issues = readonly DeepReadonly<Pick<z.core.$ZodIssue, "path" | "message">>[];
const wrongIn = (text: ListText, issues: Issues) => {
  const filed = filedSchema.safeParse(JSON.parse(text)).data;
  return issues.map(({ path, message }) => {
    const rows = path[0] === "forGood" ? filed?.forGood : filed?.rows;
    const at = rows?.filter((_, index) => index === path[1]).map(({ file }) => file) ?? [];
    return [...path, ...at, message].join(" ");
  });
};

export const nakedListIn: NakedListIn = (text) => {
  const read = readIn(text);
  if (!read.success)
    throw new Error(
      `${LIST_FILE}: not as it should be: ${wrongIn(text, read.error.issues).join("; ")}`,
    );
  const { rows, forGood } = read.data;
  const twice = [...twiceIn(rows), ...twiceIn(forGood)];
  if (twice.length > 0)
    throw new Error(`${LIST_FILE}: listed twice, where each is once: ${twice.join(", ")}`);
  const whys = new Map(forGood.map(({ file, why }) => [file, why]));
  const uncounted = forGood.filter(({ file }) => !rows.some((row) => row.file === file));
  if (uncounted.length > 0)
    throw new Error(
      `${LIST_FILE}: for good, and not in rows: ${uncounted.map(({ file }) => file).join(", ")}`,
    );
  return rows.map(({ file, most }) => ({ file, naked: most, forGood: whys.get(file) ?? null }));
};
