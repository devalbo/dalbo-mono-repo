import {
  type CheckCount,
  countsInOrder,
  countsOf,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import type { CheckReport } from "dalbo-limits";
import { z } from "zod";
import type { Asked } from "#src/codeSmells/asked.ts";
import { smellSchema, type SmellSite } from "#src/codeSmells/codeSmells.contract.ts";
import type { LintSite } from "#src/codeSmells/lintRatchet/lintRatchet.contract.ts";
import { lintRuleNameSchema } from "#src/lintCounts/lintCounts.contract.ts";
import {
  laterForSchema,
  type LaterLines,
  laterNameSchema,
  type LintBucketed,
  type SmellBucketed,
} from "./bucket.contract.ts";

/** What's for later, in words and in a result's counts (slice-023k). */

type Later = LintSite | SmellSite;
type Bucketed = LintBucketed | SmellBucketed;

const COMMAND = "pnpm counts:for-later";
const namedSchema = z.union([
  z.object({ rule: lintRuleNameSchema }).transform(({ rule }) => shownWords(rule)),
  z.object({ smell: smellSchema }).transform(({ smell }) => shownWords(smell)),
]);
/** A rule or a smell, by its name alone. */
export const nameOf = (one: Later | Bucketed): ShownWords => namedSchema.parse(one);

/** A result's counts with those for later among them, by a name of their own. */
const withLater = (counts: readonly CheckCount[], later: readonly Later[]): readonly CheckCount[] =>
  countsInOrder([
    ...counts,
    ...countsOf(
      later.map((one) => ({ of: laterNameSchema.parse(`for-later/${nameOf(one)}`), in: one.file })),
      false,
    ),
  ]);

/** A check's lines, the last with how many are for later, where any is, and what shows them. */
const sayingLater = (
  lines: readonly ShownWords[],
  later: readonly Later[],
): readonly ShownWords[] =>
  later.length === 0
    ? lines
    : lines.map((line, at) =>
        at === lines.length - 1
          ? shownWords(`${line}; ${String(later.length)} for later: ${COMMAND}`)
          : line,
      );

/** A check's answer with those for later in it: its counts, and its last line where it judged. */
export const alsoLater = (
  { today }: Pick<Asked, "today">,
  report: CheckReport,
  later: readonly Later[],
): CheckReport => ({
  ...report,
  lines: today ? report.lines : sayingLater(report.lines, later),
  counts: withLater(report.counts, later),
});

/** Grouped, the most first, and by name where as many. */
const mostFirst = (found: readonly Later[], by: (one: Later) => ShownWords) =>
  [...Map.groupBy(found, by)].toSorted(
    ([one, some], [other, others]) => others.length - some.length || (one < other ? -1 : 1),
  );

const lineByLine = (found: readonly Later[]) =>
  found
    .toSorted((one, other) => one.line - other.line)
    .map(({ file, line }) => shownWords(`    ${file}:${String(line)}`));

/** What's to be looked at, for one in the junk drawer; and the slice one waits for. */
const toComeIn = ({ laterFor }: Bucketed): readonly ShownWords[] => {
  if (laterFor.is === "waits-for-a-slice") return [shownWords(`  waits for: ${laterFor.slice}`)];
  return laterFor.is === "junk-drawer" ? [shownWords(`  to look at: ${laterFor.toLookAt}`)] : [];
};

const eachOf = (
  later: readonly Later[],
  bucketed: readonly Bucketed[],
  under: typeof lineByLine,
): readonly ShownWords[] =>
  bucketed
    .map((one) => ({
      name: nameOf(one),
      why: one.why,
      toCome: toComeIn(one),
      found: later.filter((each) => nameOf(each) === nameOf(one)),
    }))
    .toSorted(
      (one, other) => other.found.length - one.found.length || (one.name < other.name ? -1 : 1),
    )
    .flatMap(({ name, why, toCome, found }) => [
      shownWords(`${name}: ${String(found.length)}, as ${why}`),
      ...toCome,
      ...mostFirst(found, ({ file }) => shownWords(file)).flatMap(([file, some]) => [
        shownWords(`  ${file}: ${String(some.length)}`),
        ...under(some),
      ]),
    ]);

/** What an entry can be for later for, as the contract has them: the junk drawer is the last. */
const KINDS = laterForSchema.options.map(({ shape }) => shape.is.value);

/** By what each is for later for, and under that by rule. */
const saidOf = (
  later: readonly Later[],
  bucketed: readonly Bucketed[],
  under: typeof lineByLine,
): readonly ShownWords[] =>
  KINDS.flatMap((kind) => {
    const some = bucketed.filter(({ laterFor }) => laterFor.is === kind);
    return some.length === 0
      ? []
      : [shownWords(`for later as ${kind}:`), ...eachOf(later, some, under)];
  });

export const laterLines: LaterLines = (later, bucketed) => saidOf(later, bucketed, () => []);
/** The same, with each line under its file. */
export const laterLinesEach: LaterLines = (later, bucketed) => saidOf(later, bucketed, lineByLine);
