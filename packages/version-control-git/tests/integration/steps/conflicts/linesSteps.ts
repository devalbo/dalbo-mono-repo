import { type FileText, fileTextSchema } from "dalbo-facts";
import type { MergedByLine } from "dalbo-version-control";
import { Given, When } from "quickpickle";
import { expect } from "vitest";
import { holdsTable } from "#tests/helpers/real/asked/keeps.ts";
import { asksOf, begins, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import {
  cellOf,
  columnOf,
  quotedIn,
  type StepWord,
  type Table,
} from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** Texts merged by line (slice-066). */

const LINES = ["one", "two", "three", "four", "five"];
Given(
  /^a (?<system>\w+) repo, and a text of the five lines "one" to "five"$/u,
  async (told: Told, system: StepWord) => {
    await begins(told, system);
  },
);
const BASE = fileTextSchema.parse(LINES.map((line) => `${line}\n`).join(""));
/** The five lines with one changed, as `one, to "ONE"` says. */
const changedBy = (said: StepWord): FileText => {
  const [from = "", to] = [said.split(", to ")[0], quotedIn(said)];
  if (!LINES.includes(from)) throw new Error(`no step knows what this is: ${said}`);
  return fileTextSchema.parse(BASE.replace(`${from}\n`, `${to}\n`));
};
const MARKS = /^(?:<{7}|={7}|>{7})/u;
/** A merged text, as the table says it: its lines, or those between marks and those that aren't. */
const textSaid = ({ is, text }: MergedByLine): StepWord => {
  const lines = text.split("\n").filter((line) => line !== "");
  if (is === "settled") return lines.join(", ");
  const [opens, parts, closes] = ["<<<<<<<", "=======", ">>>>>>>"].map((mark) =>
    lines.findIndex((line) => line.startsWith(mark)),
  );
  const [ours, theirs] = [
    lines.slice(Number(opens) + 1, parts),
    lines.slice(Number(parts) + 1, closes),
  ];
  const others = [...lines.slice(0, opens), ...lines.slice(Number(closes) + 1)];
  if (others.some((line) => MARKS.test(line))) return "more than one conflict";
  return `ours ${ours.join(", ")}; theirs ${theirs.join(", ")}; once ${others.join(", ")}`;
};
/** The table's own words for the two that are left in conflict: "OURS" and "THEIRS" are each between marks, with a neighbour that's in neither side's own lines. */
const LEFT: ReadonlyMap<StepWord, StepWord> = new Map([
  [
    `"OURS" and "THEIRS" each between marks, and the other four lines once`,
    "ours OURS; theirs THEIRS; once one, three, four, five",
  ],
  [
    `"OURS" and "THEIRS" each between marks, and "one", "four", "five" once`,
    "ours OURS, three; theirs two, THEIRS; once one, four, five",
  ],
]);
When(
  "I merge it by line four times, where ours and theirs have each changed one line of it:",
  async (told: Told, table: Table) => {
    const [{ conflicts }, { folder }] = [asksOf(told), repoOf(told)];
    const texts = table.hashes().map((row) => {
      const [ours, theirs] = [cellOf(row, "ours has changed"), cellOf(row, "theirs has changed")];
      return { base: BASE, ours: changedBy(ours), theirs: changedBy(theirs) };
    });
    const merged = await Promise.all(
      texts.map((three) => valueOf(conflicts.mergedByLine(folder, three))),
    );
    holdsTable.set(told, (expected) => {
      const are = merged.map(({ is }) => is.replaceAll("-", " "));
      expect(are).toStrictEqual(columnOf(expected, "it is"));
      const said = columnOf(expected, "its text").map((text) => LEFT.get(text) ?? text);
      expect(merged.map((each) => textSaid(each))).toStrictEqual(said);
    });
  },
);
