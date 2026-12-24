import { type ShownWords, shownWords } from "dalbo-brands";
import type { Agent, SliceState } from "dalbo-facts";
import type {
  BroughtStands,
  RoadmapAnswer,
  RoadmapAsked,
  RoadmapHoleColumn,
  RoadmapHoleStanding,
  RoadmapPrinted,
  RoadmapRow,
  SliceParts,
  TerminalWidth,
} from "./view.contract.ts";

/**
 * The roadmap in words (slice-039, Design 3 to 5 and "Flavors"): the same rows and columns as a table or as markdown.
 * Nothing's cut but `short`'s names in a grid, which is for a person.
 */

type Table = Extract<RoadmapAnswer, { is: "table" }>;

/** What a cell says of nothing there, which dalbo knows; and of what it can't know yet. */
const NOTHING = shownWords("-");
const NOT_BUILT = shownWords("not built");

/** A name is a line, whatever breaks it has. */
const inALine = (name: RoadmapRow["name"]): ShownWords =>
  name === null ? NOTHING : shownWords(name.replaceAll(/\r\n|[\n\r\u2028\u2029]/gu, " "));

const orNothing = (said: SliceState | Agent | null): ShownWords =>
  said === null ? NOTHING : shownWords(said);

const partsSaid = (parts: SliceParts): ShownWords => {
  if (parts.is === "none") return NOTHING;
  return shownWords(parts.is === "open" ? `${String(parts.count)} open` : "all ended");
};

/** What brings a column, and where that stands (Design 4's table). */
export const broughtSaid = ({
  broughtBy,
  stands,
}: Pick<RoadmapHoleStanding, "broughtBy" | "stands">): ShownWords => {
  if (broughtBy.is === "backlog-item") {
    return shownWords(`no slice yet: item ${String(broughtBy.item)}`);
  }
  const after: Readonly<Record<BroughtStands, ShownWords>> = {
    "to-come": shownWords(""),
    "no-slice": shownWords(""),
    overdue: shownWords(", landed: overdue"),
    dropped: shownWords(", dropped: no slice brings it"),
  };
  return shownWords(`${broughtBy.slice}${after[stands]}`);
};

type SetIn = (row: RoadmapRow) => ShownWords;
/** A part under its parent, in a table and in markdown, whose cells lose the spaces they start with. */
const BY_SPACES: SetIn = ({ slice, depth }) => shownWords(`${"  ".repeat(depth)}${slice}`);
const BY_ARROWS: SetIn = ({ slice, depth }) =>
  shownWords(depth === 0 ? slice : `${"↳".repeat(depth)} ${slice}`);

/** A column: its head, and its cell in a row. */
interface Column {
  readonly head: RoadmapHoleColumn | "SLICE" | "STATE" | "OWNER" | "PARTS" | "NAME";
  readonly of: (row: RoadmapRow) => ShownWords;
}
const STATE: Column = { head: "STATE", of: ({ state }) => orNothing(state) };
const NAME: Column = { head: "NAME", of: ({ name }) => inALine(name) };

const columnsOf = (
  holes: Table["holes"],
  flavor: RoadmapAsked["flavor"],
  setIn: SetIn,
): readonly Column[] => {
  const slice: Column = { head: "SLICE", of: setIn };
  if (flavor === "short") return [slice, STATE, NAME];
  return [
    slice,
    STATE,
    { head: "OWNER", of: ({ owner }) => orNothing(owner) },
    { head: "PARTS", of: ({ parts }) => partsSaid(parts) },
    ...holes.map(({ column }): Column => ({ head: column, of: () => NOT_BUILT })),
    NAME,
  ];
};

/** `columns`, each with its widest cell's width. */
const measured = (columns: readonly Column[], rows: Table["rows"]) =>
  columns.map(({ head, of }) => ({
    head,
    of,
    width: Math.max(head.length, ...rows.map((row) => of(row).length)),
  }));

const plain = (columns: readonly Column[], rows: Table["rows"]): readonly ShownWords[] => {
  const wide = measured(columns, rows);
  return [
    wide.map(({ head, width }) => head.padEnd(width)),
    ...rows.map((row) => wide.map(({ of, width }) => of(row).padEnd(width))),
  ].map((cells) => shownWords(cells.join("  ").trimEnd()));
};

/** The least a cut name is left, however narrow the terminal. */
const LEAST = 20;

const boxed = (cells: readonly ShownWords[]) => shownWords(`│ ${cells.join(" │ ")} │`);

/** Lines drawn between the rows and columns; the names cut to what `across` leaves them, if it's given. */
const gridded = (
  columns: readonly Column[],
  rows: Table["rows"],
  across: TerminalWidth | null,
): readonly ShownWords[] => {
  const widest = measured(columns, rows);
  // Each cell has a space at both sides and a line after, and the first a line before.
  const others = widest.reduce(
    (sum, { head, width }) => sum + 3 + (head === "NAME" ? 0 : width),
    1,
  );
  const wide = widest.map((column) =>
    column.head === "NAME" && across !== null
      ? { ...column, width: Math.min(column.width, Math.max(LEAST, across - others)) }
      : column,
  );
  const ruled = (left: "┌" | "├" | "└", between: "┬" | "┼" | "┴", right: "┐" | "┤" | "┘") =>
    shownWords(`${left}${wide.map(({ width }) => "─".repeat(width + 2)).join(between)}${right}`);
  const heads = boxed(wide.map(({ head, width }) => shownWords(head.padEnd(width))));
  const lines = rows.map((row) =>
    boxed(
      wide.map(({ of, width }) => {
        const cell = of(row);
        // a half of an emoji, where the cut falls inside one, dropped (cl-rp1/473#1)
        const cut = cell.slice(0, width - 1).replace(/[\uD800-\uDBFF]$/u, "");
        return shownWords((cell.length > width ? `${cut}…` : cell).padEnd(width));
      }),
    ),
  );
  return [
    ruled("┌", "┬", "┐"),
    heads,
    ...lines.flatMap((each) => [ruled("├", "┼", "┤"), each]),
    ruled("└", "┴", "┘"),
  ];
};

const markdown = (columns: readonly Column[], rows: Table["rows"]): readonly ShownWords[] =>
  [
    columns.map(({ head }) => shownWords(head)),
    columns.map(() => shownWords("---")),
    ...rows.map((row) => columns.map(({ of }) => shownWords(of(row).replaceAll("|", "\\|")))),
  ].map((cells) => shownWords(`| ${cells.join(" | ")} |`));

const moreSaid = (more: RoadmapAnswer["moreOpen"]): ShownWords =>
  shownWords(`${String(more)} more open: view roadmap full`);

/** Under `short`: how many more are open, and what isn't built. */
const underShort = ({ holes, moreOpen }: Table, isMarkdown: boolean): readonly ShownWords[] => {
  const names = holes.map(({ column }) => column.toLowerCase()).join(", ");
  const lines = [
    ...(moreOpen === 0 ? [] : [moreSaid(moreOpen)]),
    ...(holes.length === 0 ? [] : [shownWords(`not built yet: ${names}`)]),
  ];
  if (lines.length === 0) return [];
  return ["", ...lines.map((line) => (isMarkdown ? `- ${line}` : line))].map((line) =>
    shownWords(line),
  );
};

/** Under `full`: what brings each column that isn't built. */
const underFull = ({ holes }: Table, isMarkdown: boolean): readonly ShownWords[] => {
  if (holes.length === 0) return [];
  const width = Math.max(...holes.map(({ column }) => column.length));
  return [
    "",
    "not built yet, in dalbo:",
    ...(isMarkdown ? [""] : []),
    ...holes.map((hole) =>
      isMarkdown
        ? `- ${hole.column}: ${broughtSaid(hole)}`
        : `  ${hole.column.padEnd(width)}  ${broughtSaid(hole)}`,
    ),
  ].map((line) => shownWords(line));
};

/** Nothing to show: never that nothing's open where `short` alone has nothing. */
const nothingSaid = ({ filtered, moreOpen }: Extract<RoadmapAnswer, { is: "nothing-open" }>) => {
  if (moreOpen > 0) return shownWords(`nothing being built or owned; ${moreSaid(moreOpen)}`);
  return shownWords(filtered ? "nothing open for that" : "nothing open");
};

export const roadmapPrinted: RoadmapPrinted = (answer, flavor, format, gridAcross) => {
  if (answer.is === "nothing-open") return nothingSaid(answer);
  const { rows, holes } = answer;
  const isMarkdown = format === "markdown";
  const columns = columnsOf(holes, flavor, isMarkdown ? BY_ARROWS : BY_SPACES);
  const table = () =>
    gridAcross === null
      ? plain(columns, rows)
      : gridded(columns, rows, flavor === "short" ? gridAcross : null);
  return shownWords(
    [
      ...(isMarkdown ? markdown(columns, rows) : table()),
      ...(flavor === "short" ? underShort : underFull)(answer, isMarkdown),
    ].join("\n"),
  );
};
