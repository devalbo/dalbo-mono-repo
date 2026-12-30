import { shownWords } from "dalbo-brands";
import { commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { type FileText, fileTextSchema, type Ports, type RepoPath } from "dalbo-limits";
import { askedOr, type AsksLists, type Cant, type ComparedWith } from "./history.ts";
import type { Approvers, ListCompared } from "./listsHeld.contract.ts";
import {
  APPROVERS,
  approversIn,
  HELD,
  type HeldList,
  pathOf,
  type Read,
  rowsIn,
} from "./reading.ts";

/** The lists, and who may approve a raise, as they were at the commit they're held to (slice-047d, Design 2 and 3). */

export interface Before {
  readonly is: "before";
  /** A list's rows then, null where it wasn't there. */
  readonly rowsOf: (one: HeldList) => Read<ListCompared["before"]>;
  /** Null where the file wasn't there, or can't be read, and then nobody may. */
  readonly mayApprove: Approvers | null;
  readonly approversChanged: boolean;
}

/** One a repo may be without allows nothing where it isn't there, so its first row is a raise as any is. */
const notThere = ({ mayBeGone }: HeldList): ListCompared["before"] =>
  mayBeGone === true ? [] : null;

const PATHS = [APPROVERS, ...HELD.map(({ list }) => pathOf(list))];
type Texts = ReadonlyMap<RepoPath, FileText>;
/** Which commit, of which repo. */
interface Then {
  readonly root: FilePath;
  readonly commit: ComparedWith;
}
interface TextsThen {
  readonly is: "texts";
  readonly texts: Texts;
}
/** Each of them that was there, all by one question. */
const textsThen = async (asks: AsksLists, { root, commit }: Then): Promise<TextsThen | Cant> => {
  const paths = PATHS.map((path) => filePathSchema.parse(path));
  const then = await askedOr("LIST_UNREADABLE", () =>
    asks.textsAt(root, commitSchema.parse(commit), paths),
  );
  if (then.is === "cant") return then;
  const texts = PATHS.flatMap((path, at): readonly (readonly [RepoPath, FileText])[] => {
    const text = then.value[at] ?? null;
    return text === null ? [] : [[path, fileTextSchema.parse(text)]];
  });
  return { is: "texts", texts: new Map(texts) };
};

export const beforeAt = async (
  asks: AsksLists,
  { root, commit }: Then,
  readText: Ports["readText"],
): Promise<Before | Cant> => {
  const then = await textsThen(asks, { root, commit });
  if (then.is === "cant") return then;
  const approvers = then.texts.get(APPROVERS) ?? null;
  const read = approvers === null ? null : approversIn(approvers);
  return {
    is: "before",
    rowsOf: (one) => {
      const text = then.texts.get(pathOf(one.list));
      return text === undefined
        ? { is: "read", value: notThere(one) }
        : rowsIn(one, text, shownWords(`at ${commit}`));
    },
    mayApprove: read?.is === "read" ? read.value : null,
    approversChanged: approvers !== readText(APPROVERS),
  };
};
