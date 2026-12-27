import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type CheckReport,
  failing,
  type FileText,
  fileTextSchema,
  type FolderPath,
  packagesIn,
  type PortsAt,
  readJson,
  type RepoPath,
  unable,
} from "dalbo-limits";
import { type Argv, type Asked, askedOf, usageOf } from "#src/codeSmells/asked.ts";
import { HELD, type LintOutput, packageOf } from "#src/codeSmells/counts.ts";
import { partOf } from "#src/codeSmells/rules/smells.ts";
import { findsIn } from "#src/lintCounts/lintCounts.ts";
import {
  LINT_LIST_FILE,
  lintJudged,
  lintListedTwice,
  lintListRaised,
  lintListToday,
  lintSiteCounts,
  unheldLines,
} from "./judged.ts";
import {
  type LintList,
  lintListSchema,
  type LintNow,
  type LintSite,
  lintSiteSchema,
} from "./lintRatchet.contract.ts";
import { type ConfigPrinted, errorsIn, measuredIn } from "./measured.ts";

/**
 * lint-counts, `node packages/lint/bin/lintRatchet.ts` (slice-023b1): oxlint by the dailies' config over every package's TypeScript, each
 * design rule's count held to the root's list; or, with `--today`, the list brought down to today's counts, and up only by `--raise` with
 * the words that approve it.
 */

export const LINT_USAGE = usageOf("lintRatchet.ts");

export interface LintPorts {
  readonly portsAt: PortsAt;
  /** What oxlint prints of `files` at a root, by the dailies' config there. */
  readonly lintAt: (root: FolderPath, files: readonly RepoPath[]) => LintOutput;
  /** One of the root's configs, as oxlint reads it. */
  readonly configAt: (
    root: FolderPath,
    config: "oxlint.config.ts" | "oxlint.dailies.config.ts",
  ) => ConfigPrinted;
  readonly writeList: (root: FolderPath, text: FileText) => void;
}

/** Everything found, and what it was found by. */
interface Looked {
  readonly sites: readonly LintSite[];
  readonly now: LintNow;
}

/** Each file is named, so no `.eslintignore` or the like takes a folder out unseen: given a folder, oxlint reads those too. */
const looked = (
  { lintAt, configAt }: LintPorts,
  root: FolderPath,
  paths: readonly RepoPath[],
): Looked => {
  const files = paths.filter((path) => path.startsWith("packages/") && HELD.test(path));
  const packages = packagesIn(paths);
  const daily = configAt(root, "oxlint.dailies.config.ts");
  const sites = findsIn(lintAt(root, files))
    .filter(({ mark }) => mark === "design")
    .map(({ rule, file, line }) =>
      lintSiteSchema.parse({
        rule,
        package: packageOf(file, packages),
        part: partOf(file),
        file,
        line,
      }),
    );
  return {
    sites,
    now: {
      measured: measuredIn(daily),
      errors: errorsIn(configAt(root, "oxlint.config.ts"), daily),
    },
  };
};

/** The list written at today's counts, or what would have to rise or be measured otherwise. */
const broughtToday = (
  { raise, approvedBy, root }: Asked,
  { sites, now }: Looked,
  list: LintList | null,
  writeList: LintPorts["writeList"],
): CheckReport => {
  if (list !== null && approvedBy !== null && !raise) return unable([LINT_USAGE]);
  const counts = lintSiteCounts(sites, now.measured);
  const { lowered, wouldRise, measuredOtherwise } = lintListToday(sites, now.measured, list);
  const next =
    approvedBy === null ? lowered : lintListRaised(sites, now.measured, list, approvedBy);
  if (next === null)
    return failing(
      [
        ...wouldRise.map(
          (row) => `✗ ${row.package} ${row.part}: ${row.rule} would rise to ${String(row.most)}`,
        ),
        ...measuredOtherwise,
        list === null
          ? `✗ ${LINT_LIST_FILE} isn't there: --today --approved-by "<words>" makes it`
          : `✗ ${LINT_LIST_FILE} is as it was: a row rises, or what's measured changes, only by --raise --approved-by "<words>"`,
      ].map((line) => shownWords(line)),
      counts,
    );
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

const answered = (asked: Asked, found: Looked, list: LintList | null, ports: LintPorts) => {
  if (list === null) return broughtToday(asked, found, null, ports.writeList);
  if (!asked.today) return lintJudged(found.sites, found.now, list);
  const twice = lintListedTwice(list);
  return twice.length > 0
    ? failing(twice, lintSiteCounts(found.sites, found.now.measured))
    : broughtToday(asked, found, list, ports.writeList);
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
    return answered(asked, found, list.kind === "unusable" ? null : list.value, ports);
  } catch (error) {
    return unable(couldntLook(shownWords(String(error))));
  }
};
