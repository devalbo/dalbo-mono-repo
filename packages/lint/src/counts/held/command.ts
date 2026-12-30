import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type CheckReport,
  failing,
  folderPathSchema,
  passing,
  type Ports,
  type PortsAt,
  unable,
} from "dalbo-limits";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { type Before, beforeAt } from "./before.ts";
import { heldTo } from "./heldTo.ts";
import { type AsksLists, type Base, baseOf, type Cant, cant, everApprovedBy } from "./history.ts";
import type { Approval, Held, ListCompared } from "./listsHeld.contract.ts";
import {
  APPROVERS,
  approversIn,
  HELD,
  type HeldList,
  overAllIn,
  pathOf,
  type Read,
  rowsNow,
  unnamedIn,
} from "./reading.ts";
import {
  approvedLine,
  besideRaised,
  countsRaised,
  countsUnapproved,
  refusedLine,
  TO_APPROVE,
  toDo,
  unapprovedLine,
  wrongSaid,
} from "./said.ts";
import { unapprovedIn } from "./unapprovedIn.ts";

/**
 * lists-held, `node packages/lint/bin/listsHeld.ts [<root>] [--json]` (slice-047d): no row of an approved list goes up without an approval of its
 * own. Each list is held to itself where the branch left `main`; the checks that read a list hold the code to it.
 */

export const USAGE = shownWords("usage: node packages/lint/bin/listsHeld.ts [<root>] [--json]");

export interface HeldPorts {
  readonly portsAt: PortsAt;
  readonly asks: AsksLists;
}
type At = Extract<Base, { readonly is: "at" }>;

/** What's wrong at the root itself, before any list is compared: a list nobody holds, or who may approve said wrongly. */
const wrongAtRoot = async ({ listPaths, readText }: Ports): Promise<readonly Cant[]> => {
  const paths = await listPaths();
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

/** What's checked out: its files, and the commit they're held to. */
interface Here {
  readonly at: At;
  readonly readText: Ports["readText"];
}
/** A list compared, with each approval over the whole of it. */
interface ListRead extends ListCompared {
  readonly overAll: readonly Approval[];
}
/** One list with itself as it was, or why it can't be compared. */
const comparedOf = (one: HeldList, before: Before, { at, readText }: Here): Read<ListRead> => {
  const text = readText(pathOf(one.list));
  const now = rowsNow(one, text);
  if (now.is === "cant") return now;
  const overAll = overAllIn(one, text);
  if (overAll.is === "cant") return overAll;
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
      overAll: overAll.value,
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

/** The lists compared, and what they're compared with. */
interface Compared {
  readonly is: "compared";
  readonly at: At;
  readonly before: Before;
  readonly each: readonly ListRead[];
}

const reportOf = ({ at, before, each }: Compared, held: readonly Held[]): CheckReport => {
  const approved = held.flatMap((one) => one.approved);
  const not = held.flatMap((one) => one.not);
  const rows = each.reduce((sum, { now }) => sum + now.length, 0);
  const against = `${String(rows)} rows of ${String(each.length)} lists, held to ${at.of} at ${at.commit.slice(0, 9)}`;
  const more = [...approved.map((one) => approvedLine(one)), ...besideLines(before, each, not)];
  const unapproved = besideRaised(
    each.flatMap((one) => unapprovedIn(one)),
    not,
  );
  if (not.length + unapproved.length === 0) {
    const raised =
      approved.length === 0 ? "none raised" : `${String(approved.length)} raised, each approved`;
    const verdict = shownWords(`lists-held ✓: ${raised}, of ${against}`);
    return { ...passing(verdict, []), lines: [...more, verdict] };
  }
  return failing(
    [
      ...not.map((one) => refusedLine(one)),
      ...unapproved.map((one) => unapprovedLine(one)),
      ...more,
      ...toDo(not),
      ...(unapproved.length === 0 ? [] : [TO_APPROVE]),
      shownWords(`lists-held ✗: ${wrongSaid(not, unapproved)}, of ${against}`),
    ],
    [...countsRaised(not), ...countsUnapproved(unapproved)],
  );
};

interface NotCompared {
  readonly is: "not-compared";
  readonly cants: readonly Cant[];
}
const notCompared = (cants: readonly Cant[]): NotCompared => ({ is: "not-compared", cants });

/** Each list as it is and as it was, or every reason it can't be said. */
const comparedAt = async (
  ports: Ports,
  asks: AsksLists,
  root: FilePath,
): Promise<Compared | NotCompared> => {
  const wrong = await wrongAtRoot(ports);
  if (wrong.length > 0) return notCompared(wrong);
  const at = await baseOf(asks, root);
  if (at.is === "cant") return notCompared([at]);
  const before = await beforeAt(asks, { root, commit: at.commit }, ports.readText);
  if (before.is === "cant") return notCompared([before]);
  const read = HELD.map((one) => comparedOf(one, before, { at, readText: ports.readText }));
  const cants = read.filter((one) => one.is === "cant");
  const each = read.flatMap((one) => (one.is === "read" ? [one.value] : []));
  if (cants.length > 0) return notCompared(cants);
  return { is: "compared", at, before, each };
};

/** Why it can't say, which never passes. */
const cannot = (cants: readonly Cant[]) =>
  unable([
    ...cants.map(({ code, why }) => shownWords(`✗ ${code}: ${why}`)),
    shownWords("lists-held ✗: not compared"),
  ]);

export const listsHeldRun = async (
  argv: Readonly<typeof process.argv>,
  { portsAt, asks }: HeldPorts,
): Promise<CheckReport> => {
  const [given = ".", ...rest] = argv;
  if (rest.length > 0 || given.startsWith("-")) return unable([USAGE]);
  const root = folderPathSchema.parse(given);
  const at = filePathSchema.parse(given);
  const compared = await comparedAt(portsAt(root), asks, at);
  if (compared.is === "not-compared") return cannot(compared.cants);
  const held = await Promise.all(compared.each.map((one) => heldTo(one, everApprovedBy(asks, at))));
  return reportOf(compared, held);
};
