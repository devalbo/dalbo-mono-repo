import { countsInOrder, countsOf, shownWords } from "dalbo-brands";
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
const INSTEAD: Readonly<Record<NeverAllowed, unknown>> = {
  "@ts-ignore": "put the type right. In a test, @ts-expect-error shows that one is refused",
  "@ts-nocheck": "it hides a whole file: take it out, and put the types right",
  "every-lint-rule": "it names no rule, so it hides them all: put the code right",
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
  const kinds = Map.groupBy(needRow, ({ what }) => (typeof what === "object" ? what.kind : what));
  const each = [...kinds].map(([kind, { length }]) => `${String(length)} ${kind}`).toSorted();
  return `${each.length === 0 ? "none" : each.join(", ")}; and ${String(inTests.length)} @ts-expect-error in tests, each showing a type is refused`;
};

export const switchedOffJudged: SwitchedOffJudged = ({ found, list, held, read }) => {
  const there = new Set(held);
  const wereRead = new Set(read);
  const inTests = found.filter((one) => showsARefusal(one));
  const needRow = found.filter((one) => !showsARefusal(one));
  const listed = new Set(list.approved.map((row) => switchOffKey(row.file, allowedBy(row))));
  const byKey = Map.groupBy(needRow, ({ file, what }) =>
    typeof what === "object" ? switchOffKey(file, what) : null,
  );
  const lines = [
    ...held.filter((file) => !wereRead.has(file)).map((file) => `✗ ${file}: it wasn't read`),
    ...needRow.flatMap(({ file, line, what }) => {
      const at = `✗ ${file}:${String(line)}: `;
      if (typeof what !== "object")
        return [`${at}${what}: never allowed, by a row or not: ${String(INSTEAD[what])}`];
      return listed.has(switchOffKey(file, what))
        ? []
        : [
            `${at}${wordsOf(what)}: not in ${SWITCHED_OFF_LIST}. Put the code right, or ask devalbo for a row`,
          ];
    }),
    ...list.approved.flatMap((row) =>
      againstRow(row, byKey.get(switchOffKey(row.file, allowedBy(row))) ?? [], there.has(row.file)),
    ),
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
