import { type ShownWords, shownWords } from "dalbo-brands";
import { type FileText, type RepoPath, repoPathSchema } from "dalbo-limits";
import { z } from "zod";
import { type List, LISTS } from "#src/counts/approvedLists.ts";
import type { Row } from "#src/counts/listRows.ts";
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
/** The secrets scan's: its rows are by a match's hash, which no count says, and its form is other repos' too, so no command raises or lowers it. */
export const BY_HAND = listFileSchema.parse("secrets-scan-allowed.approved.json");
export const pathOf = (list: ListFile): RepoPath => repoPathSchema.parse(list);

/** What's read, or why it can't be. */
export type Read<Value> = { readonly is: "read"; readonly value: Value } | Cant;

type Parsed<Value> =
  | { readonly is: "read"; readonly value: Value }
  | { readonly is: "wrong"; readonly why: ShownWords };
/** A list's JSON as its rows are read from it. */
type Form = (list: z.core.util.JSONType) => z.core.util.JSONType;
export const asItIs: Form = (list) => list;
/** A text read by a schema, or what's wrong with it: that it isn't JSON, first. */
const readBy = <Value>(schema: z.ZodType<Value>, text: FileText, form: Form): Parsed<Value> => {
  try {
    const read = schema.safeParse(form(z.json().parse(JSON.parse(text))));
    return read.success
      ? { is: "read", value: read.data }
      : { is: "wrong", why: shownWords(z.prettifyError(read.error)) };
  } catch {
    return { is: "wrong", why: shownWords("it isn't JSON") };
  }
};

const rowRead = ({ name, says, approvedBy, heldAs }: Row): RowRead => ({
  name: heldAs ?? name,
  says,
  approvedBy,
});
const wrongIn = (file: RepoPath, where: ShownWords, wrong: ShownWords) =>
  cant("LIST_UNREADABLE", shownWords(`${file}, ${where}: ${wrong}`));

/** A list with nothing beside its rows. */
const NOTHING: z.ZodType<readonly Row[]> = z.json().transform(() => []);
/** Which text of a list it is, for what's said of it; and the form it's read in: only `main`'s may be an old one. */
interface Which {
  readonly where: ShownWords;
  readonly form: Form;
}
/** A list's rows, and what's beside them. */
export const rowsIn = (
  { list, rows, beside }: Pick<List, "rows" | "beside"> & Pick<HeldList, "list">,
  text: FileText,
  { where, form }: Which,
): Read<readonly RowRead[]> => {
  const file = pathOf(list);
  const both = readBy(rows, text, form);
  if (both.is === "wrong") return wrongIn(file, where, both.why);
  const more = readBy(beside ?? NOTHING, text, form);
  return more.is === "wrong"
    ? wrongIn(file, where, more.why)
    : { is: "read", value: [...both.value, ...more.value].map((row) => rowRead(row)) };
};

/** A list as it is now: none of its names on two rows. One that isn't there is gone, but where a repo may be without it, and then it allows nothing. */
export const rowsNow = (one: HeldList, text: FileText | null): Read<readonly RowRead[]> => {
  if (text === null)
    return one.mayBeGone === true
      ? { is: "read", value: [] }
      : cant("LIST_GONE", shownWords(`${one.list} isn't at the root`));
  const read = rowsIn(one, text, { where: shownWords("as it is now"), form: asItIs });
  if (read.is === "cant") return read;
  const twice = namedTwice(read.value);
  return twice.length === 0
    ? read
    : cant("TWO_OF_A_NAME", shownWords(`${one.list} has ${twice.join("; ")}`));
};

/** Who may approve, in a text of `dalbo/approvers.json`. */
export const approversIn = (text: FileText): Read<Approvers> => {
  const read = readBy(approversSchema, text, asItIs);
  return read.is === "wrong" ? wrongIn(APPROVERS, shownWords("as it is now"), read.why) : read;
};

/** An approved list at the root that none of ours reads: nobody would hold it. */
export const unnamedIn = (paths: readonly RepoPath[]): readonly RepoPath[] =>
  paths.filter(
    (path) =>
      path.endsWith(ENDS) && !path.includes("/") && !HELD.some(({ list }) => pathOf(list) === path),
  );
