import { type ShownWords, shownWords } from "dalbo-brands";
import { type FileText, type RepoPath, repoPathSchema } from "dalbo-limits";
import { z } from "zod";
import { type List, LISTS, type Row } from "#src/counts/approvedLists.ts";
import { namedTwice } from "./heldTo.ts";
import { type Cant, cant } from "./history.ts";
import {
  type Approvers,
  approversSchema,
  type ListFile,
  listFileSchema,
  type RowRead,
} from "./listsHeld.contract.ts";

/** The approved lists, and who may approve a raise, read as they are now and as they were (slice-047d, Design 1 and 3). */

export const APPROVERS = repoPathSchema.parse("dalbo/approvers.json");
const ENDS = ".approved.json";

/** Each of the lists there are, by its file. */
export const HELD = LISTS.map((one) => ({ ...one, list: listFileSchema.parse(one.file) }));
export type HeldList = (typeof HELD)[number];
export const pathOf = (list: ListFile): RepoPath => repoPathSchema.parse(list);

/** What's read, or why it can't be. */
export type Read<Value> = { readonly is: "read"; readonly value: Value } | Cant;

/** A text read by a schema, or what's wrong with it. */
const readBy = <Value>(schema: z.ZodType<Value>, text: FileText): z.ZodSafeParseResult<Value> => {
  try {
    return schema.safeParse(JSON.parse(text));
  } catch {
    // It isn't JSON: read as its text, which no list is, so the schema says so.
    return schema.safeParse(text);
  }
};

const rowRead = ({ name, says, approvedBy, heldAs }: Row): RowRead => ({
  name: heldAs ?? name,
  says,
  approvedBy,
});
const wrongIn = (file: RepoPath, where: ShownWords, error: z.ZodError) =>
  cant("LIST_UNREADABLE", shownWords(`${file}, ${where}: ${z.prettifyError(error)}`));

/** A list with nothing beside its rows. */
const NOTHING: z.ZodType<readonly Row[]> = z.json().transform(() => []);
/** A list's rows, and what's beside them. */
export const rowsIn = (
  { list, rows, beside }: Pick<List, "rows" | "beside"> & Pick<HeldList, "list">,
  text: FileText,
  where: ShownWords,
): Read<readonly RowRead[]> => {
  const file = pathOf(list);
  const both = readBy(rows, text);
  if (!both.success) return wrongIn(file, where, both.error);
  const more = readBy(beside ?? NOTHING, text);
  return more.success
    ? { is: "read", value: [...both.data, ...more.data].map((row) => rowRead(row)) }
    : wrongIn(file, where, more.error);
};

/** A list as it is now: none of its names on two rows. One that isn't there is gone, but where a repo may be without it, and then it allows nothing. */
export const rowsNow = (one: HeldList, text: FileText | null): Read<readonly RowRead[]> => {
  if (text === null)
    return one.mayBeGone === true
      ? { is: "read", value: [] }
      : cant("LIST_GONE", shownWords(`${one.list} isn't at the root`));
  const read = rowsIn(one, text, shownWords("as it is now"));
  if (read.is === "cant") return read;
  const twice = namedTwice(read.value);
  return twice.length === 0
    ? read
    : cant("TWO_OF_A_NAME", shownWords(`${one.list} has ${twice.join("; ")}`));
};

/** Who may approve, in a text of `dalbo/approvers.json`. */
export const approversIn = (text: FileText): Read<Approvers> => {
  const read = readBy(approversSchema, text);
  return read.success
    ? { is: "read", value: read.data }
    : wrongIn(APPROVERS, shownWords("as it is now"), read.error);
};

/** An approved list at the root that none of ours reads: nobody would hold it. */
export const unnamedIn = (paths: readonly RepoPath[]): readonly RepoPath[] =>
  paths.filter(
    (path) =>
      path.endsWith(ENDS) && !path.includes("/") && !HELD.some(({ list }) => pathOf(list) === path),
  );
