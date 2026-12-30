import { type CheckCount, countsOf, type ShownWords, shownWords } from "dalbo-brands";
import type { Approved, Held, NotApproved, Raised, Unapproved } from "./listsHeld.contract.ts";
import { APPROVERS, BY_HAND } from "./reading.ts";

/** What lists-held says of each raised row, and what it counts (slice-047d). */

/** How a row whose approval is one text begins it. */
export const AS_ONE_TEXT = shownWords(
  'who and when, the time given: `devalbo, 2026-12-29T04:36:55.685Z: "yes"`',
);

const WHY: Readonly<Record<NotApproved, ShownWords>> = {
  "no-approval": shownWords("it has no approval of its own"),
  "approved-before": shownWords(
    "its approval has been in this list before, or git couldn't look: each raise has a new one",
  ),
  "no-time": shownWords(`its approval has to begin with ${AS_ONE_TEXT}`),
  "not-an-approver": shownWords(`who approved it isn't named in main's ${APPROVERS}`),
};

const LONGEST = 160;
/** A name, cut where it's how the whole lint is measured, which runs to pages. */
const short = (name: ShownWords) =>
  name.length > LONGEST ? shownWords(`${name.slice(0, LONGEST)}…`) : name;

const saysOf = ({ says }: Raised["row"]) => (says === null ? "any number" : String(says));
/** From what to what: a new row that lets by a thing, and no count, is only new. */
const fromTo = ({ row, was }: Raised) => {
  if (was !== null) return `${saysOf(was)} -> ${saysOf(row)}`;
  return row.says === null ? "new" : `new, at ${saysOf(row)}`;
};
const rose = (raised: Raised) => `${raised.list}: ${short(raised.row.name)}: ${fromTo(raised)}`;
const moved = ({ perhapsFrom }: Raised) =>
  perhapsFrom === null
    ? ""
    : `. It may have moved from ${short(perhapsFrom)}: a move needs an approval too`;

/** An approval as whoever reviews it needs it: who, when, what they were asked, and their words. */
const wordsOf = ({ approvedBy }: Approved["row"]) =>
  typeof approvedBy === "string"
    ? approvedBy
    : `${approvedBy.approver}, ${approvedBy.at}, asked "${approvedBy.asked}": "${approvedBy.words}"`;

export const approvedLine = (raised: Approved): ShownWords =>
  shownWords(`  ${rose(raised)}, approved by ${wordsOf(raised.row)}`);
const BY_COMMAND = shownWords(
  "  put each right, then `pnpm lists:today`; or, once it's approved, `pnpm lists:today --raise <list>`, with the approval",
);
const BY_WRITING = shownWords(
  `  ${BY_HAND} is written by hand: take the row out, or begin its \`approved\` with who approved it and when, the time given`,
);
/** What to do of what's refused, once for them all. */
export const toDo = (not: Held["not"]): readonly ShownWords[] => [
  ...(not.some(({ list }) => list !== BY_HAND) ? [BY_COMMAND] : []),
  ...(not.some(({ list }) => list === BY_HAND) ? [BY_WRITING] : []),
];
export const refusedLine = (raised: Held["not"][number]): ShownWords =>
  shownWords(`✗ ${rose(raised)}: ${WHY[raised.why]}${moved(raised)}`);

/** Those of `unapproved` that weren't refused as raised already: one row is said once. */
export const besideRaised = (
  unapproved: readonly Unapproved[],
  not: Held["not"],
): readonly Unapproved[] =>
  unapproved.filter(
    ({ list, row }) => !not.some((one) => one.list === list && one.row.name === row.name),
  );
const WHY_UNAPPROVED: Readonly<Record<Unapproved["why"], ShownWords>> = {
  "no-approval": shownWords("nobody has approved it, by itself or with the whole list"),
  "no-time": WHY["no-time"],
  "not-an-approver": WHY["not-an-approver"],
};
export const unapprovedLine = ({ list, row, why }: Unapproved): ShownWords =>
  shownWords(`✗ ${list}: ${short(row.name)}: ${WHY_UNAPPROVED[why]}`);
export const TO_APPROVE = shownWords(
  "  a row that nobody has approved comes out, or is approved: on the row, or over the whole list in its `approvedBy`, by somebody who may",
);
export const countsUnapproved = (unapproved: readonly Unapproved[]): readonly CheckCount[] =>
  countsOf(
    unapproved.map(({ list }) => ({ of: "approved-by-nobody", in: list })),
    false,
  );

/** One a list, how many of its rows went up with no approval of their own. The check's own count: no list has a row for it. */
export const countsRaised = (not: Held["not"]): readonly CheckCount[] =>
  countsOf(
    not.map(({ list }) => ({ of: "raised-with-no-approval", in: list })),
    false,
  );

/** How many of each kind are wrong, those there are. */
export const wrongSaid = (not: Held["not"], unapproved: readonly Unapproved[]): ShownWords =>
  shownWords(
    [
      ...(not.length === 0 ? [] : [`${String(not.length)} raised with no approval of its own`]),
      ...(unapproved.length === 0
        ? []
        : [`${String(unapproved.length)} approved by nobody who may`]),
    ].join(" and "),
  );
