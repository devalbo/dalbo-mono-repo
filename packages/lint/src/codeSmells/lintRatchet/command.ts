import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type CheckReport,
  failing,
  type FileText,
  fileTextSchema,
  type FolderPath,
  type PortsAt,
  readJson,
  unable,
} from "dalbo-limits";
import { type Argv, type Asked, askedOf, usageOf } from "#src/codeSmells/asked.ts";
import { alsoLater } from "#src/codeSmells/bucket/said.ts";
import {
  LINT_LIST_FILE,
  lintJudged,
  lintListedTwice,
  lintListRaised,
  lintListToday,
  lintSiteCounts,
  unheldLines,
} from "./judged.ts";
import { type LintList, lintListSchema } from "./lintRatchet.contract.ts";
import { looked, type Looked, type LookPorts } from "./looked.ts";

/**
 * lint-counts, `node packages/lint/bin/lintRatchet.ts` (slice-023b1): oxlint by the dailies' config over every package's TypeScript, each
 * design rule's count held to the root's list; or, with `--today`, the list brought down to today's counts, and up only by `--raise` with
 * the words that approve it.
 */

export const LINT_USAGE = usageOf("lintRatchet.ts");

export interface LintPorts extends LookPorts {
  readonly portsAt: PortsAt;
  readonly writeList: (root: FolderPath, text: FileText) => void;
}

/** What was found, and the list it's held to, where there's one. */
interface Counted {
  readonly found: Looked;
  readonly list: LintList | null;
}

/** Why the list is as it was: what would have to rise or be measured otherwise, or that it isn't there. */
const asItWas = (
  { wouldRise, measuredOtherwise }: ReturnType<typeof lintListToday>,
  list: LintList | null,
): readonly ShownWords[] =>
  [
    ...wouldRise.map(
      (row) => `✗ ${row.package} ${row.part}: ${row.rule} would rise to ${String(row.most)}`,
    ),
    ...measuredOtherwise,
    list === null
      ? `✗ ${LINT_LIST_FILE} isn't there: --today --approved-by "<words>" makes it`
      : `✗ ${LINT_LIST_FILE} is as it was: a row rises, or what's measured changes, only by --raise --approved-by "<words>"`,
  ].map((line) => shownWords(line));

/** The list written at today's counts, or why it's as it was. */
const broughtToday = (
  { raise, approvedBy, root }: Asked,
  { found: { sites, now }, list }: Counted,
  writeList: LintPorts["writeList"],
): CheckReport => {
  if (list !== null && approvedBy !== null && !raise) return unable([LINT_USAGE]);
  const counts = lintSiteCounts(sites, now.measured);
  const today = lintListToday(sites, now.measured, list);
  const next =
    approvedBy === null
      ? today.lowered
      : lintListRaised({ sites, measured: now.measured }, list, approvedBy);
  if (next === null) return failing(asItWas(today, list), counts);
  writeList(root, fileTextSchema.parse(`${JSON.stringify(next, null, 2)}\n`));
  return {
    exit: 0,
    counts,
    lines: [
      shownWords(`${LINT_LIST_FILE}: ${String(next.rows.length)} rows, at today's counts`),
      // Written all the same: the check fails until each is named.
      ...unheldLines(sites, now),
    ],
  };
};

const couldntLook = (why: ShownWords): readonly ShownWords[] =>
  [`✗ oxlint couldn't run, or be read: ${why}`, "lint-counts ✗: not judged"].map((line) =>
    shownWords(line),
  );

const answered = (
  asked: Asked,
  { found, list }: Counted,
  writeList: LintPorts["writeList"],
): CheckReport => {
  if (list === null) return broughtToday(asked, { found, list }, writeList);
  if (!asked.today) return lintJudged(found.sites, found.now, list);
  const twice = lintListedTwice(list);
  return twice.length > 0
    ? failing(twice, lintSiteCounts(found.sites, found.now.measured))
    : broughtToday(asked, { found, list }, writeList);
};

export const lintRatchetRun = (argv: Argv, ports: LintPorts): CheckReport => {
  const asked = askedOf(argv);
  if (asked === null) return unable([LINT_USAGE]);
  const { readText, listPaths } = ports.portsAt(asked.root);
  const paths = listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const none = readText(LINT_LIST_FILE) === null;
  const list = readJson(readText, LINT_LIST_FILE, lintListSchema);
  if (list.kind === "unusable" && !(none && asked.today))
    return unable([shownWords(`✗ ${list.why}`)]);
  try {
    const found = looked(ports, asked.root, paths);
    const kept = list.kind === "unusable" ? null : list.value;
    const report = answered(asked, { found, list: kept }, ports.writeList);
    return alsoLater(asked, report, found.later);
  } catch (error) {
    return unable(couldntLook(shownWords(String(error))));
  }
};
