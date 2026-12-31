import { countsInOrder, countsOf, type ShownWords, shownWords } from "dalbo-brands";
import { repoPathSchema } from "dalbo-limits";
import {
  type ListKept,
  pastLines,
  rowsOf,
  rowsRisen,
  rowsToday,
  twiceLines,
  underLines,
} from "#src/codeSmells/rowsKept.ts";
import type { Approval } from "#src/counts/held/listsHeld.contract.ts";
import { type LintRule, lintRuleNameSchema } from "#src/lintCounts/lintCounts.contract.ts";
import {
  type LintJudged,
  type LintList,
  type LintListToday,
  lintListSchema,
  type LintMeasured,
  type LintNow,
  type LintRow,
  lintRowSchema,
  type LintSite,
} from "./lintRatchet.contract.ts";

/**
 * lint-counts' list, lint-counts.approved.json: the most each design rule may flag in each package's part, and what the counts are measured
 * by (slice-023b1; rowsKept.ts says how a list goes only down).
 */

export const LINT_LIST_FILE = repoPathSchema.parse("lint-counts.approved.json");
const AT_NONE_FILE = "packages/lint/src/lintCounts/atNone.ts";

const FINDS: ListKept<Pick<LintSite, "rule" | "package" | "part">, LintSite, LintRow> = {
  file: LINT_LIST_FILE,
  /** By rule, then package, then part, in byte order. */
  keyOf: ({ rule, package: folder, part }) => shownWords(`${rule}\u0000${folder}\u0000${part}`),
  say: ({ rule, package: folder, part }) => shownWords(`${folder} ${part}: ${rule}`),
  rowOf: ({ rule, package: folder, part }, most) =>
    lintRowSchema.parse({ rule, package: folder, part, most }),
};

/** Those with a home here: what a smell counts already has its own. */
const heldOf = (sites: readonly LintSite[], { countedBySmell }: LintMeasured) =>
  sites.filter(({ rule }) => !Object.hasOwn(countedBySmell, rule));

/** Every find, by its rule and file; one that a smell counts needs no row here. */
export const lintSiteCounts = (
  sites: readonly LintSite[],
  { countedBySmell }: LintMeasured,
): ReturnType<LintJudged>["counts"] =>
  countsInOrder(
    [true, false].flatMap((needsApproval) =>
      countsOf(
        sites
          .filter(({ rule }) => Object.hasOwn(countedBySmell, rule) !== needsApproval)
          .map(({ rule, file }) => ({ of: rule, in: file })),
        needsApproval,
      ),
    ),
  );

export const lintListedTwice = ({ rows }: Pick<LintList, "rows">): readonly ShownWords[] =>
  twiceLines(FINDS, rows);

/** Each of `names` that isn't the same in the list and now, by what each side says of it. */
const changed = (
  what: "design rule" | "rule counted by a smell" | "rule with finds for later",
  names: readonly LintRule[],
  [listed, now]: readonly ((name: LintRule) => ReturnType<typeof JSON.stringify> | undefined)[],
): readonly ShownWords[] =>
  [...new Set(names)].toSorted().flatMap((name) => {
    const [was, is] = [listed?.(name), now?.(name)].map((said) => said ?? "not there");
    return was === is
      ? []
      : [
          shownWords(
            `✗ measured otherwise: ${what} ${name}: ${String(is)}, and the list has ${String(was)}`,
          ),
        ];
  });

const namesIn = (of: LintMeasured["designRules"] | LintMeasured["countedBySmell"]) =>
  Object.keys(of).map((name) => lintRuleNameSchema.parse(name));

/** A design rule's setting in words, so two are compared whole. */
const settingIn = (measured: LintMeasured) => (name: LintRule) =>
  Object.hasOwn(measured.designRules, name)
    ? JSON.stringify(measured.designRules[name])
    : undefined;

/** What lets some of a rule's finds by, in words, with why and by whose. */
const forLaterIn =
  ({ forLater }: LintMeasured) =>
  (name: LintRule) =>
    JSON.stringify(forLater.find(({ rule }) => rule === name));

/** Each difference between what the list was measured by and what there is now. */
export const measuredLines = (listed: LintMeasured, now: LintMeasured): readonly ShownWords[] => [
  ...changed(
    "design rule",
    [...namesIn(listed.designRules), ...namesIn(now.designRules)],
    [settingIn(listed), settingIn(now)],
  ),
  ...changed(
    "rule counted by a smell",
    [...namesIn(listed.countedBySmell), ...namesIn(now.countedBySmell)],
    [(name) => listed.countedBySmell[name], (name) => now.countedBySmell[name]],
  ),
  ...changed(
    "rule with finds for later",
    [...listed.forLater, ...now.forLater].map(({ rule }) => rule),
    [forLaterIn(listed), forLaterIn(now)],
  ),
  ...now.leftOut
    .filter((glob) => !listed.leftOut.includes(glob))
    .map((glob) =>
      shownWords(`✗ measured otherwise: ${glob} is left out, and the list doesn't have it`),
    ),
  ...listed.leftOut
    .filter((glob) => !now.leftOut.includes(glob))
    .map((glob) =>
      shownWords(`✗ measured otherwise: ${glob} is no longer left out, and the list has it`),
    ),
];

/** A row for a rule that has another home, or none. */
const strayLines = (
  rows: readonly LintRow[],
  { measured, errors }: LintNow,
): readonly ShownWords[] =>
  [...new Set(rows.map(({ rule }) => rule))].flatMap((rule) => {
    const why = [
      ...(errors.includes(rule) ? ["oxlint.config.ts has it as an error"] : []),
      ...(Object.hasOwn(measured.designRules, rule) ? [] : ["it isn't a design rule"]),
      ...(Object.hasOwn(measured.countedBySmell, rule) ? ["a smell counts it already"] : []),
    ];
    return why.map((each) => shownWords(`✗ ${LINT_LIST_FILE} has a row for ${rule}, and ${each}`));
  });

/** A design rule nothing holds: no row, no error and no smell. One with finds is past its row already, and said there. */
export const unheldLines = (
  sites: readonly LintSite[],
  { measured, errors }: LintNow,
): readonly ShownWords[] => {
  const homes = new Set<LintRule>([...errors, ...sites.map(({ rule }) => rule)]);
  return namesIn(measured.designRules)
    .filter((rule) => !homes.has(rule) && !Object.hasOwn(measured.countedBySmell, rule))
    .map((rule) =>
      shownWords(
        `✗ ${rule} has come to none, and nothing holds it there: name it in ${AT_NONE_FILE}`,
      ),
    );
};

/** What's wrong that isn't a count: of the list, and of what's measured. */
const otherLines = (
  sites: readonly LintSite[],
  now: LintNow,
  list: LintList,
): readonly ShownWords[] => [
  ...lintListedTwice(list),
  ...strayLines(list.rows, now),
  ...unheldLines(sites, now),
  ...Object.keys(now.measured.countedBySmell)
    .filter((rule) => !Object.hasOwn(now.measured.designRules, rule))
    .map((rule) =>
      shownWords(`✗ ${rule} is named with the smell that counts it, and isn't a design rule`),
    ),
  ...measuredLines(list.measured, now.measured),
];

export const lintJudged: LintJudged = (sites, now, list) => {
  const held = heldOf(sites, now.measured);
  const today = rowsOf(FINDS, held);
  const risen = rowsRisen(FINDS, today, list.rows);
  const under = underLines(FINDS, today, list.rows);
  const others = otherLines(sites, now, list);
  const counts = lintSiteCounts(sites, now.measured);
  const finds = `${String(held.length)} find${held.length === 1 ? "" : "s"}`;
  if (risen.length + under.length + others.length === 0)
    return {
      exit: 0,
      counts,
      lines: [shownWords(`lint-counts ✓: ${finds}, each count as ${LINT_LIST_FILE} has it`)],
    };
  return {
    exit: 1,
    counts,
    lines: [
      ...pastLines(FINDS, { risen, rows: list.rows, sites: held }),
      ...under,
      ...others,
      shownWords(
        `lint-counts ✗: ${String(risen.length)} past, ${String(under.length)} under, ${String(others.length)} otherwise wrong, of ${finds}`,
      ),
    ],
  };
};

export const lintListToday: LintListToday = (sites, measured, list) => {
  const today = rowsOf(FINDS, heldOf(sites, measured));
  const wouldRise = rowsRisen(FINDS, today, list?.rows ?? []);
  const measuredOtherwise = list === null ? [] : measuredLines(list.measured, measured);
  if (list === null || wouldRise.length + measuredOtherwise.length > 0)
    return { lowered: null, wouldRise, measuredOtherwise };
  const rows = rowsToday(FINDS, { today, rows: list.rows }, null);
  return { lowered: { ...list, rows: [...rows] }, wouldRise, measuredOtherwise };
};

/** Today's finds, and what they're measured by. */
interface Today {
  readonly sites: readonly LintSite[];
  readonly measured: LintMeasured;
}

/**
 * The list at today's counts and measure, each row that rose with the approval of it; or one made, approved by it. A change in what's measured
 * has no row, so its approval is beside it.
 */
export const lintListRaised = (
  { sites, measured }: Today,
  list: LintList | null,
  approval: Approval,
): LintList => {
  const today = rowsOf(FINDS, heldOf(sites, measured));
  if (list === null) return lintListSchema.parse({ approvedBy: [approval], measured, rows: today });
  const same = measuredLines(list.measured, measured).length === 0;
  return lintListSchema.parse({
    ...list,
    ...(same ? {} : { measuredApprovedBy: approval }),
    measured,
    rows: rowsToday(FINDS, { today, rows: list.rows }, approval),
  });
};
