/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/check.ts at 7ce6e0de0. */
import { countsOf, shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { type CheckReport, repoPathSchema } from "dalbo-limits";
import { codeSmellsDailySchema, smellRowSchema } from "./codeSmells.contract.ts";
import type {
  CodeSmellsDaily,
  CodeSmellsList,
  ListToday,
  SmellRow,
  SmellSite,
  SmellsJudged,
} from "./codeSmells.contract.ts";

/**
 * code-smells' list, code-smells.approved.json: the most of each smell each package's part may hold, a row for each that
 * holds any. A count past its row, or any where there's no row, fails, naming each site; a count under its row fails too,
 * until the row is lowered to it, or taken out at none: so the list only goes down.
 */

export const LIST_FILE = repoPathSchema.parse("code-smells.approved.json");

/** What a count is kept by: a package, its part and a smell. */
type Counted = Pick<SmellSite, "package" | "part" | "smell">;

const say = ({ package: folder, part, smell }: Counted) =>
  shownWords(`${folder} ${part}: ${smell}`);
/** Its place in the list: by package, then part, then smell, in byte order. */
const keyOf = ({ package: folder, part, smell }: Counted) =>
  shownWords(`${folder}\u0000${part}\u0000${smell}`);
const byKey = (a: Counted, b: Counted) => (keyOf(a) < keyOf(b) ? -1 : 1);

/** The sites of each count, by its key. */
const grouped = (sites: readonly SmellSite[]) => Map.groupBy(sites, keyOf);

/** A row for each count of any, at that count. */
export const rowsAt = (sites: readonly SmellSite[]): readonly SmellRow[] =>
  [...grouped(sites).values()]
    .flatMap((each) =>
      each
        .slice(0, 1)
        .map(({ package: folder, part, smell }) =>
          smellRowSchema.parse({ package: folder, part, smell, most: each.length }),
        ),
    )
    .toSorted(byKey);

const byKeyOf = (rows: readonly SmellRow[]): ReadonlyMap<ShownWords, SmellRow> =>
  new Map(rows.map((row) => [keyOf(row), row]));

/** Each row past what the list has for it, at today's count. */
const risen = (today: readonly SmellRow[], rows: readonly SmellRow[]): readonly SmellRow[] => {
  const listed = byKeyOf(rows);
  return today.filter((row) => row.most > (listed.get(keyOf(row))?.most ?? 0));
};

const sitesOf = (row: SmellRow, sites: readonly SmellSite[]): readonly ShownWords[] =>
  sites
    .filter((site) => keyOf(site) === keyOf(row))
    .toSorted((a, b) => (a.file === b.file ? a.line - b.line : a.file < b.file ? -1 : 1))
    .map(({ file, line }) => shownWords(`    ${file}:${String(line)}`));

/** What's said of each row above today's count. */
const underLines = (today: readonly SmellRow[], rows: readonly SmellRow[]) => {
  const now = byKeyOf(today);
  return rows.flatMap((row) => {
    const count = now.get(keyOf(row))?.most ?? 0;
    const to = count === 0 ? "none: take its row out" : `${String(count)}: lower it to that`;
    return count < row.most
      ? [shownWords(`✗ ${LIST_FILE} allows ${say(row)} ${String(row.most)}, and there's ${to}`)]
      : [];
  });
};

export const listedTwice = ({ rows }: CodeSmellsList): readonly ShownWords[] =>
  rows
    .filter((row, at) => rows.findIndex((other) => keyOf(other) === keyOf(row)) !== at)
    .map((row) => shownWords(`✗ ${LIST_FILE} lists ${say(row)} twice`));

/** Each smell in each file, listed or not: a package's part's files add up to its row. */
export const smellCounts = (sites: readonly SmellSite[]): CheckReport["counts"] =>
  countsOf(
    sites.map(({ smell, file }) => ({ of: smell, in: file })),
    true,
  );

export const smellsJudged: SmellsJudged = (sites, list) => {
  const today = rowsAt(sites);
  const past = risen(today, list.rows);
  const under = underLines(today, list.rows);
  const twice = listedTwice(list);
  const allowed = byKeyOf(list.rows);
  const count = `${String(sites.length)} smell${sites.length === 1 ? "" : "s"}`;
  if (past.length + under.length + twice.length === 0)
    return {
      exit: 0,
      lines: [shownWords(`code-smells ✓: ${count}, each count as ${LIST_FILE} has it`)],
      counts: smellCounts(sites),
    };
  return {
    exit: 1,
    counts: smellCounts(sites),
    lines: [
      ...past.flatMap((row) => [
        shownWords(
          `✗ ${say(row)}: ${String(row.most)}, past the ${String(allowed.get(keyOf(row))?.most ?? 0)} ${LIST_FILE} allows`,
        ),
        ...sitesOf(row, sites),
      ]),
      ...under,
      ...twice,
      shownWords(
        `code-smells ✗: ${String(past.length)} past, ${String(under.length)} under, ${String(twice.length)} listed twice, of ${count}`,
      ),
    ],
  };
};

export const listToday: ListToday = (sites, list) => {
  const today = rowsAt(sites);
  const wouldRise = risen(today, list?.rows ?? []);
  if (list === null || wouldRise.length > 0) return { lowered: null, wouldRise };
  const listed = byKeyOf(list.rows);
  return {
    lowered: {
      approvedBy: list.approvedBy,
      rows: today.map((row) => ({ ...listed.get(keyOf(row)), ...row })),
    },
    wouldRise,
  };
};

/** The list at today's counts, each row that rose with the words that approve it; or one made, approved by them. */
export const listRaised = (
  sites: readonly SmellSite[],
  list: CodeSmellsList | null,
  approvedBy: CodeSmellsList["approvedBy"],
): CodeSmellsList => {
  const today = rowsAt(sites);
  if (list === null) return { approvedBy, rows: today };
  const rose = new Set(risen(today, list.rows));
  const listed = byKeyOf(list.rows);
  return {
    approvedBy: list.approvedBy,
    rows: today.map((row) =>
      rose.has(row) ? { ...row, approvedBy } : { ...listed.get(keyOf(row)), ...row },
    ),
  };
};

/** A row whose count moved: what it came from, and by how many, up or down. */
export interface Moved {
  readonly row: SmellRow;
  readonly from: CodeSmellsDaily["total"];
  readonly by: CodeSmellsDaily["total"];
}
const totalSchema = codeSmellsDailySchema.shape.total;

/** Each row that rose from `was` to `is`, and each that fell, one that's gone as it was. */
export const movedRows = (was: readonly SmellRow[], is: readonly SmellRow[]) => {
  const [before, after] = [byKeyOf(was), byKeyOf(is)];
  const moves = (
    rows: readonly SmellRow[],
    others: typeof before,
    from: (row: SmellRow) => unknown,
  ): readonly Moved[] =>
    rows.flatMap((row) => {
      const by = row.most - (others.get(keyOf(row))?.most ?? 0);
      return by > 0 ? [{ row, from: totalSchema.parse(from(row)), by: totalSchema.parse(by) }] : [];
    });
  return {
    rose: moves(is, before, (row) => before.get(keyOf(row))?.most ?? 0),
    fell: moves(was, after, (row) => row.most),
  };
};
