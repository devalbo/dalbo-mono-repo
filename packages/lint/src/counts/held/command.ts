import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type Argv,
  type CheckReport,
  failing,
  folderPathSchema,
  type GitAt,
  passing,
  type Ports,
  type PortsAt,
  unable,
} from "dalbo-limits";
import { type Before, beforeAt } from "./before.ts";
import { heldTo } from "./heldTo.ts";
import { type Base, baseOf, type Cant, cant, everApprovedBy } from "./history.ts";
import type { Held, ListCompared } from "./listsHeld.contract.ts";
import {
  APPROVERS,
  approversIn,
  HELD,
  type HeldList,
  pathOf,
  type Read,
  rowsNow,
  unnamedIn,
} from "./reading.ts";
import { approvedLine, countsRaised, refusedLine } from "./said.ts";

/**
 * lists-held, `node packages/lint/bin/listsHeld.ts [<root>] [--json]` (slice-047d): no row of an approved list goes up without an approval of its
 * own. Each list is held to itself where the branch left `main`; the checks that read a list hold the code to it.
 */

export const USAGE = shownWords("usage: node packages/lint/bin/listsHeld.ts [<root>] [--json]");

export interface HeldPorts {
  readonly portsAt: PortsAt;
  readonly gitAt: GitAt;
}
type At = Extract<Base, { readonly is: "at" }>;

/** What's wrong at the root itself, before any list is compared: a list nobody holds, or who may approve said wrongly. */
const wrongAtRoot = ({ listPaths, readText }: Ports): readonly Cant[] => {
  const paths = listPaths();
  if (paths === null)
    return [cant("LIST_UNREADABLE", shownWords("git couldn't list the root's files"))];
  const approvers = readText(APPROVERS);
  const read = approvers === null ? null : approversIn(approvers);
  return [
    ...unnamedIn(paths).map((path) =>
      cant("LIST_UNNAMED", shownWords(`${path} is no list that's read here, so nobody holds it`)),
    ),
    ...(read?.is === "cant" ? [read] : []),
  ];
};

/** One list with itself as it was, or why it can't be compared. */
const comparedOf = (
  one: HeldList,
  before: Before,
  { at, readText }: { readonly at: At; readonly readText: Ports["readText"] },
): Read<ListCompared> => {
  const now = rowsNow(one, readText(pathOf(one.list)));
  if (now.is === "cant") return now;
  const was = before.rowsOf(one);
  if (was.is === "cant") return was;
  return {
    is: "read",
    value: {
      list: one.list,
      upTo: at.commit,
      before: was.value,
      now: now.value,
      mayApprove: before.mayApprove,
    },
  };
};

/** What the run says beside its verdict: who may approve changed, nobody may, and a list that wasn't there to be held to. */
const besideLines = (
  { approversChanged, mayApprove }: Before,
  each: readonly ListCompared[],
  not: Held["not"],
): readonly ShownWords[] => {
  const nobody =
    (mayApprove?.approvers ?? []).length === 0 && not.some(({ why }) => why === "not-an-approver");
  return [
    ...(approversChanged
      ? [`  ${APPROVERS} is changed here: who may approve is as main has it, till this lands`]
      : []),
    ...(nobody ? [`  main's ${APPROVERS} names nobody, or isn't there: land it first`] : []),
    ...each
      .filter(({ before }) => before === null)
      .map(({ list }) => `  ${list} is new, so there's nothing to hold it to`),
  ].map((line) => shownWords(line));
};

const reportOf = (
  { of, commit }: At,
  before: Before,
  each: readonly ListCompared[],
  held: readonly Held[],
): CheckReport => {
  const [approved, not] = [held.flatMap((one) => one.approved), held.flatMap((one) => one.not)];
  const rows = each.reduce((sum, { now }) => sum + now.length, 0);
  const against = `${String(rows)} rows of ${String(each.length)} lists, held to ${of} at ${commit.slice(0, 9)}`;
  const more = [...approved.map((one) => approvedLine(one)), ...besideLines(before, each, not)];
  if (not.length > 0)
    return failing(
      [
        ...not.map((one) => refusedLine(one)),
        ...more,
        shownWords(
          `lists-held ✗: ${String(not.length)} raised with no approval of its own, of ${against}`,
        ),
      ],
      countsRaised(not),
    );
  const verdict = shownWords(
    `lists-held ✓: ${approved.length === 0 ? "none raised" : `${String(approved.length)} raised, each approved`}, of ${against}`,
  );
  return { ...passing(verdict, []), lines: [...more, verdict] };
};

/** Why it can't say, which never passes. */
const cannot = (cants: readonly Cant[]) =>
  unable([
    ...cants.map(({ code, why }) => shownWords(`✗ ${code}: ${why}`)),
    shownWords("lists-held ✗: not compared"),
  ]);

export const listsHeldRun = async (
  argv: Argv,
  { portsAt, gitAt }: HeldPorts,
): Promise<CheckReport> => {
  const [given = ".", ...rest] = argv;
  if (rest.length > 0 || given.startsWith("-")) return unable([USAGE]);
  const root = folderPathSchema.parse(given);
  const [ports, git] = [portsAt(root), gitAt(root)];
  const wrong = wrongAtRoot(ports);
  if (wrong.length > 0) return cannot(wrong);
  const at = baseOf(git);
  if (at.is === "cant") return cannot([at]);
  const before = beforeAt(git, at.commit, ports.readText);
  if (before.is === "cant") return cannot([before]);
  const each = HELD.map((one) => comparedOf(one, before, { at, readText: ports.readText }));
  const cants = each.filter((one) => one.is === "cant");
  if (cants.length > 0) return cannot(cants);
  const lists = each.flatMap((one) => (one.is === "read" ? [one.value] : []));
  const held = await Promise.all(lists.map((one) => heldTo(one, everApprovedBy(git))));
  return reportOf(at, before, lists, held);
};
