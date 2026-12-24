import { type ShownWords, shownWords } from "dalbo-brands";
import { type Column, tableOf } from "#src/recording/usage/table.ts";
import {
  type AskedOn,
  type AskLacking,
  type AskOpen,
  type AsksPrinted,
  daysSinceSchema,
} from "./questions.contract.ts";

/** `view questions` in words (slice-046b): the oldest first, those that can't be read whole after, then those put by. */

/** The most of what an ask holds up that's shown: the ask itself, by its name, has the whole of it. */
const WIDEST = 36;
const A_DAY = 86_400_000;

const heldUp = ({ holdsUp }: AskOpen) =>
  // half of an emoji, where the cut falls inside one, is dropped
  holdsUp.length > WIDEST
    ? `${holdsUp
        .slice(0, WIDEST - 1)
        .replace(/[\uD800-\uDBFF]$/u, "")
        .trimEnd()}…`
    : holdsUp;

/** How long it's waited, in whole days; one dated after today was asked today, by a clock ahead of this one. */
const waited = (askedOn: AskedOn, today: AskedOn) => {
  const days = daysSinceSchema.parse(
    Math.max(0, Math.round((Date.parse(today) - Date.parse(askedOn)) / A_DAY)),
  );
  if (days === 0) return "today";
  return days === 1 ? "1 day" : `${String(days)} days`;
};

/** Cells as lines with no headings, each column but the last as wide as its widest. */
const inColumns = (rows: readonly (readonly ShownWords[])[]): readonly ShownWords[] =>
  rows.map((row) =>
    shownWords(
      row
        .map((cell, at) => {
          const column = rows.flatMap((each) => each.slice(at, at + 1));
          const wide = Math.max(...column.map((each) => each.length));
          return at === row.length - 1 ? cell : cell.padEnd(wide);
        })
        .join("  "),
    ),
  );

const columnsAt = (today: AskedOn): readonly Column<AskOpen>[] => [
  { head: "ASK", flush: "left", cell: ({ named }) => named },
  { head: "KIND", flush: "left", cell: ({ kind }) => kind },
  { head: "WAITING", flush: "left", cell: ({ askedOn }) => waited(askedOn, today) },
  { head: "HOLDS UP", flush: "left", cell: heldUp },
  { head: "QUESTION", flush: "left", cell: ({ question }) => question },
];

const lackingOf = (lacking: readonly AskLacking[]) => [
  "Can't be read whole:",
  ...inColumns(
    lacking.map(({ named, lacks, question }) =>
      [named, `no ${lacks.join(", ")} line`, question].map((each) => shownWords(each)),
    ),
  ),
];

export const asksPrinted: AsksPrinted = ({ open, lacking, later }, today) => {
  const none = open.length === 0 && lacking.length === 0;
  const parts = [
    none ? ["nothing outstanding"] : [],
    open.length === 0 ? [] : [tableOf(columnsAt(today), open)],
    lacking.length === 0 ? [] : lackingOf(lacking),
    later.length === 0 ? [] : [`${String(later.length)} to be asked later: ${later.join(", ")}`],
  ];
  return shownWords(
    parts
      .filter((lines) => lines.length > 0)
      .map((lines) => lines.join("\n"))
      .join("\n\n"),
  );
};
