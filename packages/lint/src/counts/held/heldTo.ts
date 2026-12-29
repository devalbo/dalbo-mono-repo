import { type ShownWords, shownWords } from "dalbo-brands";
import type {
  EverApproved,
  Held,
  HeldTo,
  ListCompared,
  NotApproved,
  Raised,
  RowRead,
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

/** Why a raised row isn't let by, or null where it is. git is asked only of one that has an approval, by somebody who may give it. */
const whyNot = async (
  { row, list }: Raised,
  { upTo, mayApprove }: ListCompared,
  everApproved: EverApproved,
): Promise<NotApproved | null> => {
  const by = row.approvedBy;
  if (by === null) return "no-approval";
  if (typeof by !== "string" && mayApprove?.approvers.includes(by.approver) !== true)
    return "not-an-approver";
  const before = await everApproved(upTo, list, by);
  return before ? "approved-before" : null;
};

export const heldTo: HeldTo = async (compared, everApproved): Promise<Held> => {
  const judged = await Promise.all(
    raisedIn(compared).map(async (raised) => {
      const why = await whyNot(raised, compared, everApproved);
      return { raised, why };
    }),
  );
  return {
    approved: judged.filter(({ why }) => why === null).map(({ raised }) => raised),
    not: judged.flatMap(({ raised, why }) => (why === null ? [] : [{ ...raised, why }])),
  };
};

/** The names more than one row has, which would be added up and seen as neither. */
export const namedTwice = (rows: readonly RowRead[]): readonly ShownWords[] =>
  [...Map.groupBy(rows, ({ name }) => name)]
    .filter(([, same]) => same.length > 1)
    .map(([name, same]) => shownWords(`${name}, ${String(same.length)} times`));
