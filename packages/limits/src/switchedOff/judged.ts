import { countsInOrder, countsOf, type ShownWords, shownWords } from "dalbo-brands";
import { failing, passing } from "#src/report.ts";
import {
  allowedBy,
  type ListableSwitchOff,
  type NeverAllowed,
  SWITCHED_OFF_LIST,
  type SwitchedOffFound,
  type SwitchedOffJudged,
  type SwitchedOffRow,
  switchOffKey,
} from "./switchedOff.contract.ts";

/** What's switched off, against the list (slice-040, Design 3 to 5): each needs its row, whose count only goes down. */

const wordsOf = (what: ListableSwitchOff) => Object.values(what).join(" ");
/** What to do of each that no row can allow. */
const INSTEAD: Readonly<Record<NeverAllowed, ShownWords>> = {
  "@ts-ignore": shownWords(
    "put the type right. In a test, @ts-expect-error shows that one is refused",
  ),
  "@ts-nocheck": shownWords("it hides a whole file: take it out, and put the types right"),
  "every-lint-rule": shownWords("it names no rule, so it hides them all: put the code right"),
};

const IN_TESTS = /(?:^|\/)(?:tests|shared-test)\//u;
/** `@ts-expect-error` in a test shows that a wrong type is refused, so it needs no row. */
const showsARefusal = (one: SwitchedOffFound) =>
  one.is === "listable" && one.what.kind === "type-error-hidden" && IN_TESTS.test(one.file);

/** What those are counted as, apart from one a row holds. */
const SHOWS_A_REFUSAL = "@ts-expect-error in tests";

/** What a result counts: each by its file, whether or not a row allows it (slice-023h). */
const countsFound = (needRow: readonly SwitchedOffFound[], inTests: readonly SwitchedOffFound[]) =>
  countsInOrder([
    ...countsOf(
      needRow.map((one) => ({
        of: one.is === "listable" ? wordsOf(one.what) : one.what,
        in: one.file,
      })),
      true,
    ),
    ...countsOf(
      inTests.map(({ file }) => ({ of: SHOWS_A_REFUSAL, in: file })),
      false,
    ),
  ]);

const againstRow = (row: SwitchedOffRow, found: readonly SwitchedOffFound[], isThere: boolean) => {
  const { file, count } = row;
  const words = wordsOf(allowedBy(row));
  const many = found.length;
  if (many === count) return [];
  if (many === 0)
    return [
      `✗ ${file}: ${words}: ${isThere ? "none that needs a row now" : "not there now"}, and ${SWITCHED_OFF_LIST} lists ${String(count)}: remove its row`,
    ];
  return many > count
    ? [
        `✗ ${file}: ${words}: ${String(many)}, past the ${String(count)} approved, at lines ${found.map(({ line }) => line).join(", ")}: put the code right, or ask devalbo to raise its row`,
      ]
    : [
        `✗ ${file}: ${words}: ${String(many)}, below the ${String(count)} ${SWITCHED_OFF_LIST} lists: lower its row to ${String(many)}, so it's kept`,
      ];
};

/** How many of each kind, for the last line, which is what's counted over time (Design 5). */
const tallied = (needRow: readonly SwitchedOffFound[], inTests: readonly SwitchedOffFound[]) => {
  const kinds = Map.groupBy(needRow, (one) => (one.is === "listable" ? one.what.kind : one.what));
  const each = [...kinds].map(([kind, { length }]) => `${String(length)} ${kind}`).toSorted();
  return `${each.length === 0 ? "none" : each.join(", ")}; and ${String(inTests.length)} @ts-expect-error in tests, each showing a type is refused`;
};

const keyOfRow = (row: SwitchedOffRow) => switchOffKey(row.file, allowedBy(row));

/** Each found that needs a row and has none, or that no row could allow. */
const unlisted = (needRow: readonly SwitchedOffFound[], approved: readonly SwitchedOffRow[]) => {
  const listed = new Set(approved.map((row) => keyOfRow(row)));
  return needRow.flatMap((one) => {
    const at = `✗ ${one.file}:${String(one.line)}: `;
    if (one.is === "never-allowed")
      return [`${at}${one.what}: never allowed, by a row or not: ${INSTEAD[one.what]}`];
    return listed.has(switchOffKey(one.file, one.what))
      ? []
      : [
          `${at}${wordsOf(one.what)}: not in ${SWITCHED_OFF_LIST}. Put the code right, or ask devalbo for a row`,
        ];
  });
};

/** Each row that isn't at what was found. */
const rowsDiffering = (
  approved: readonly SwitchedOffRow[],
  needRow: readonly SwitchedOffFound[],
  held: readonly SwitchedOffFound["file"][],
) => {
  const there = new Set(held);
  const byKey = Map.groupBy(needRow, (one) =>
    one.is === "listable" ? switchOffKey(one.file, one.what) : null,
  );
  return approved.flatMap((row) => {
    const found = byKey.get(keyOfRow(row)) ?? [];
    return againstRow(row, found, there.has(row.file));
  });
};

export const switchedOffJudged: SwitchedOffJudged = ({ found, list, held, read }) => {
  const wereRead = new Set(read);
  const inTests = found.filter((one) => showsARefusal(one));
  const needRow = found.filter((one) => !showsARefusal(one));
  const lines = [
    ...held.filter((file) => !wereRead.has(file)).map((file) => `✗ ${file}: it wasn't read`),
    ...unlisted(needRow, list.approved),
    ...rowsDiffering(list.approved, needRow, held),
  ].map((line) => shownWords(line));
  const tally = tallied(needRow, inTests);
  return lines.length === 0
    ? passing(
        shownWords(
          `switched-off-checks ✓: ${needRow.length === 0 ? "" : `${String(needRow.length)} approved: `}${tally}`,
        ),
        countsFound(needRow, inTests),
      )
    : failing(
        [
          ...lines,
          shownWords(
            `switched-off-checks ✗: ${String(lines.length)} to put right. Found: ${tally}`,
          ),
        ],
        countsFound(needRow, inTests),
      );
};
