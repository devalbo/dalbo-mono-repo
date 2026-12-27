/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/command.ts at 7ce6e0de0. */
import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { failing, fileTextSchema, passing, readJson, unable } from "dalbo-limits";
import type { CheckReport, FileText, FolderPath, PortsAt, RepoPath } from "dalbo-limits";
import { type Argv, type Asked, askedOf, usageOf } from "./asked.ts";
import {
  LIST_FILE,
  listedTwice,
  listRaised,
  listToday,
  smellCounts,
  smellsJudged,
} from "./check.ts";
import { codeSmellsListSchema } from "./codeSmells.contract.ts";
import type { CodeSmellsList, SmellSite } from "./codeSmells.contract.ts";
import { HELD, sitesIn } from "./counts.ts";
import type { LintOutput } from "./counts.ts";

/**
 * code-smells, `node packages/lint/bin/codeSmells.ts` (slice-023a): oxlint with the plugin's rules alone over every
 * package's TypeScript and the root's, each count held to the root's list; or, with `--today`, the list brought down to
 * today's counts, and up only by `--raise` with the words that approve it.
 */

export const USAGE = usageOf("codeSmells.ts");

export interface SmellsPorts {
  readonly portsAt: PortsAt;
  /** What oxlint prints of `files` at a root, by the check's own config. */
  readonly lintAt: (root: FolderPath, files: readonly RepoPath[]) => LintOutput;
  readonly writeList: (root: FolderPath, text: FileText) => void;
}

/** The list as it was, each of `lines` saying why; what was counted is so all the same. */
const refused = (sites: readonly SmellSite[], lines: readonly ShownWords[]): CheckReport =>
  failing(lines, smellCounts(sites));

/** The list written at today's counts, or each row that would have to rise. */
const broughtToday = (
  { raise, approvedBy, root }: Asked,
  sites: readonly SmellSite[],
  list: CodeSmellsList | null,
  writeList: SmellsPorts["writeList"],
): CheckReport => {
  if (list !== null && approvedBy !== null && !raise) return unable([USAGE]);
  const { lowered, wouldRise } = listToday(sites, list);
  const next = approvedBy === null ? lowered : listRaised(sites, list, approvedBy);
  if (next === null)
    return refused(
      sites,
      [
        ...wouldRise.map(
          (row) => `✗ ${row.package} ${row.part}: ${row.smell} would rise to ${String(row.most)}`,
        ),
        list === null
          ? `✗ ${LIST_FILE} isn't there: --today --approved-by "<words>" makes it`
          : `✗ ${LIST_FILE} is as it was: a row rises only by --raise --approved-by "<words>"`,
      ].map((line) => shownWords(line)),
    );
  writeList(root, fileTextSchema.parse(`${JSON.stringify(next, null, 2)}\n`));
  return passing(
    shownWords(`${LIST_FILE}: ${String(next.rows.length)} rows, at today's counts`),
    smellCounts(sites),
  );
};

export const codeSmellsRun = (
  argv: Argv,
  { portsAt, lintAt, writeList }: SmellsPorts,
): CheckReport => {
  const asked = askedOf(argv);
  if (asked === null) return unable([USAGE]);
  const { readText, listPaths } = portsAt(asked.root);
  const paths = listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const none = readText(LIST_FILE) === null;
  const list = readJson(readText, LIST_FILE, codeSmellsListSchema);
  if (list.kind === "unusable" && !(none && asked.today))
    return unable([shownWords(`✗ ${list.why}`)]);
  const files = paths.filter((path) => HELD.test(path));
  const read = sitesIn(lintAt(asked.root, files), files, paths);
  if (read.is !== "read") return unable([...read.lines, shownWords("code-smells ✗: not judged")]);
  if (list.kind === "unusable") return broughtToday(asked, read.sites, null, writeList);
  if (!asked.today) return smellsJudged(read.sites, list.value);
  const twice = listedTwice(list.value);
  return twice.length > 0
    ? refused(read.sites, twice)
    : broughtToday(asked, read.sites, list.value, writeList);
};
