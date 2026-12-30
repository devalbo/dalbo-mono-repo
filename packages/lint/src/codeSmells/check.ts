/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/check.ts at 7ce6e0de0. */
import { countsOf, shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { type CheckReport, repoPathSchema } from "dalbo-limits";
import { smellRowSchema } from "./codeSmells.contract.ts";
import type {
  CodeSmellsList,
  KeptRow,
  ListToday,
  SmellRow,
  SmellSite,
  SmellsJudged,
} from "./codeSmells.contract.ts";
import type { Approval } from "#src/counts/held/listsHeld.contract.ts";
import {
  type ListKept,
  type ListMoved,
  pastLines,
  rowsMoved,
  rowsOf,
  rowsRisen,
  rowsToday,
  twiceLines,
  underLines,
} from "./rowsKept.ts";

/**
 * code-smells' list, code-smells.approved.json: the most of each smell each package's part may hold (rowsKept.ts says how a list goes only
 * down).
 */

export const LIST_FILE = repoPathSchema.parse("code-smells.approved.json");

/** What a count is kept by: a package, its part and a smell, one that's gone among them. */
type Counted = Pick<KeptRow, "package" | "part" | "smell">;

const SMELLS: ListKept<Counted, SmellSite, SmellRow> = {
  file: LIST_FILE,
  /** By package, then part, then smell, in byte order. */
  keyOf: ({ package: folder, part, smell }) => shownWords(`${folder}\u0000${part}\u0000${smell}`),
  say: ({ package: folder, part, smell }) => shownWords(`${folder} ${part}: ${smell}`),
  rowOf: ({ package: folder, part, smell }, most) =>
    smellRowSchema.parse({ package: folder, part, smell, most }),
};

/** A row for each count of any, at that count. */
export const rowsAt = (sites: readonly SmellSite[]): readonly SmellRow[] => rowsOf(SMELLS, sites);

export const listedTwice = ({ rows }: CodeSmellsList): readonly ShownWords[] =>
  twiceLines(SMELLS, rows);

/** Each smell in each file, listed or not: a package's part's files add up to its row. */
export const smellCounts = (sites: readonly SmellSite[]): CheckReport["counts"] =>
  countsOf(
    sites.map(({ smell, file }) => ({ of: smell, in: file })),
    true,
  );

export const smellsJudged: SmellsJudged = (sites, list) => {
  const today = rowsAt(sites);
  const risen = rowsRisen(SMELLS, today, list.rows);
  const under = underLines(SMELLS, today, list.rows);
  const twice = listedTwice(list);
  const count = `${String(sites.length)} smell${sites.length === 1 ? "" : "s"}`;
  if (risen.length + under.length + twice.length === 0)
    return {
      exit: 0,
      lines: [shownWords(`code-smells ✓: ${count}, each count as ${LIST_FILE} has it`)],
      counts: smellCounts(sites),
    };
  return {
    exit: 1,
    counts: smellCounts(sites),
    lines: [
      ...pastLines(SMELLS, { risen, rows: list.rows, sites }),
      ...under,
      ...twice,
      shownWords(
        `code-smells ✗: ${String(risen.length)} past, ${String(under.length)} under, ${String(twice.length)} listed twice, of ${count}`,
      ),
    ],
  };
};

export const listToday: ListToday = (sites, list) => {
  const today = rowsAt(sites);
  const wouldRise = rowsRisen(SMELLS, today, list?.rows ?? []);
  if (list === null || wouldRise.length > 0) return { lowered: null, wouldRise };
  return {
    lowered: {
      ...list,
      rows: rowsToday(SMELLS, { today, rows: list.rows }, null),
    },
    wouldRise,
  };
};

/** The list at today's counts, each row that rose with the approval of it; or one made, approved by it. */
export const listRaised = (
  sites: readonly SmellSite[],
  list: CodeSmellsList | null,
  approval: Approval,
): CodeSmellsList => {
  const today = rowsAt(sites);
  if (list === null) return { approvedBy: [approval], forLater: [], rows: today };
  return {
    ...list,
    rows: rowsToday(SMELLS, { today, rows: list.rows }, approval),
  };
};

/** Each row that rose from `was` to `is`, and each that fell, one that's gone as it was. */
export const movedRows = (was: readonly KeptRow[], is: readonly KeptRow[]): ListMoved<KeptRow> =>
  rowsMoved(SMELLS, was, is);
