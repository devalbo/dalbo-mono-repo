/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/command.ts at 7ce6e0de0. */
import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { failing, fileTextSchema, passing, readJson, unable } from "dalbo-limits";
import type { CheckReport, FileText, FolderPath, PortsAt, RepoPath } from "dalbo-limits";
import { type Argv, type Asked, askedOf, usageOf } from "./asked.ts";
import { smellsParted } from "#src/codeSmells/bucket/parted.ts";
import { alsoLater } from "#src/codeSmells/bucket/said.ts";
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
import type { LintOutput, SitesRead } from "./counts.ts";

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

/** Every smell at a root, among `paths`, every file git lists; or why there's no telling. */
export const smellsRead = (
  { lintAt }: Pick<SmellsPorts, "lintAt">,
  root: FolderPath,
  paths: readonly RepoPath[],
): SitesRead => {
  const files = paths.filter((path) => HELD.test(path));
  return sitesIn(lintAt(root, files), files, paths);
};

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

/** What's held, and the list it's held to, where there's one. */
interface Counted {
  readonly sites: readonly SmellSite[];
  readonly list: CodeSmellsList | null;
}

const answered = (
  asked: Asked,
  { sites, list }: Counted,
  writeList: SmellsPorts["writeList"],
): CheckReport => {
  if (list === null) return broughtToday(asked, sites, null, writeList);
  if (!asked.today) return smellsJudged(sites, list);
  const twice = listedTwice(list);
  return twice.length > 0 ? refused(sites, twice) : broughtToday(asked, sites, list, writeList);
};

export const codeSmellsRun = (argv: Argv, ports: SmellsPorts): CheckReport => {
  const asked = askedOf(argv);
  if (asked === null) return unable([USAGE]);
  const { portsAt, writeList } = ports;
  const { readText, listPaths } = portsAt(asked.root);
  const paths = listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const none = readText(LIST_FILE) === null;
  const list = readJson(readText, LIST_FILE, codeSmellsListSchema);
  if (list.kind === "unusable" && !(none && asked.today))
    return unable([shownWords(`✗ ${list.why}`)]);
  const read = smellsRead(ports, asked.root, paths);
  if (read.is !== "read") return unable([...read.lines, shownWords("code-smells ✗: not judged")]);
  const kept = list.kind === "unusable" ? null : list.value;
  const { held, later } = smellsParted(read.sites, kept?.forLater ?? []);
  return alsoLater(asked, answered(asked, { sites: held, list: kept }, writeList), later);
};
