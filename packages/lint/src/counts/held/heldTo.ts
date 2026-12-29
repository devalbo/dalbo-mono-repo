import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type ApprovedAtIn,
  approvedAtSchema,
  type EverApproved,
  type Held,
  type HeldTo,
  type ListCompared,
  type NotApproved,
  type Raised,
  type RowRead,
} from "./listsHeld.contract.ts";

/** A list beside itself as it was: each row that lets by more than it did, and whether its approval is one of its own (slice-047d, Design 3 and 4). */

type ByName = ReadonlyMap<ShownWords, RowRead>;
const byName = (rows: readonly RowRead[]): ByName =>
  new Map<ShownWords, RowRead>(rows.map((row) => [row.name, row]));

/** Whether a row lets by more than it did: one that's new, that's higher, or that had a count and has none. */
const isRaised = (now: RowRead, was: RowRead | undefined) => {
  if (was === undefined) return true;
  if (was.says === null) return false;
  return now.says === null || now.says > was.says;
};

/** How much a row fell by, or all it had where it's gone; null for one with no count that's gone, and undefined where it didn't fall. */
const fellBy = (was: RowRead, now: RowRead | undefined) => {
  if (now === undefined) return was.says;
  return was.says !== null && now.says !== null && now.says < was.says
    ? was.says - now.says
    : undefined;
};

/** A row that fell by as much as `row` rose, so whoever reads it can judge a move quickly. */
const movedFrom = (row: RowRead, before: ByName, now: ByName): ShownWords | null => {
  const rose = row.says === null ? null : row.says - (before.get(row.name)?.says ?? 0);
  return (
    [...before.values()].find(
      (was) => was.name !== row.name && fellBy(was, now.get(was.name)) === rose,
    )?.name ?? null
  );
};

/** Each row of `now` that's raised, in its order. */
const raisedIn = ({ list, before, now }: ListCompared): readonly Raised[] => {
  if (before === null) return [];
  const [had, has] = [byName(before), byName(now)];
  return now
    .filter((row) => isRaised(row, had.get(row.name)))
    .map((row) => ({
      list,
      row,
      was: had.get(row.name) ?? null,
      perhapsFrom: movedFrom(row, had, has),
    }));
};

/** How the secrets scan's approvals begin: who, and when, with whatever's after. */
const BEGINS = /^(?<approver>[^\s,]+), (?<at>\S+Z)(?=[\s:,]|$)/u;
/** Who and when, from how a sentence begins; null where the time isn't given, as with a day alone. */
export const approvedAtIn: ApprovedAtIn = (words) =>
  approvedAtSchema.safeParse({ ...BEGINS.exec(words)?.groups }).data ?? null;

const refused = (raised: Raised, why: NotApproved): Held => ({
  approved: [],
  not: [{ ...raised, why }],
});
/** Which of the two a raised row is in. git is asked only of one that has an approval, by somebody who may give it. */
const judged = async (
  raised: Raised,
  { upTo, mayApprove }: ListCompared,
  everApproved: EverApproved,
): Promise<Held> => {
  const { row, list } = raised;
  const { approvedBy } = row;
  if (approvedBy === null) return refused(raised, "no-approval");
  const by = typeof approvedBy === "string" ? approvedAtIn(approvedBy) : approvedBy;
  if (by === null) return refused(raised, "no-time");
  if (mayApprove?.approvers.includes(by.approver) !== true)
    return refused(raised, "not-an-approver");
  const before = await everApproved(upTo, list, by);
  return before
    ? refused(raised, "approved-before")
    : { approved: [{ ...raised, row: { ...row, approvedBy } }], not: [] };
};

export const heldTo: HeldTo = async (compared, everApproved): Promise<Held> => {
  const each = await Promise.all(
    raisedIn(compared).map((raised) => judged(raised, compared, everApproved)),
  );
  return {
    approved: each.flatMap(({ approved }) => approved),
    not: each.flatMap(({ not }) => not),
  };
};

/** The names more than one row has, which would be added up and seen as neither. */
export const namedTwice = (rows: readonly RowRead[]): readonly ShownWords[] =>
  [...Map.groupBy(rows, ({ name }) => name)]
    .filter(([, same]) => same.length > 1)
    .map(([name, same]) => shownWords(`${name}, ${String(same.length)} times`));
