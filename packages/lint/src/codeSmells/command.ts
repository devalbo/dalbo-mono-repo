/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/command.ts at 7ce6e0de0. */
import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { failing, passing, readJson, unable } from "dalbo-limits";
import type { CheckReport, FolderPath, JsonRead, Ports, PortsAt, RepoPath } from "dalbo-limits";
import { type Argv, rootAsked, usageOf } from "./asked.ts";
import { smellsParted } from "#src/codeSmells/bucket/parted.ts";
import { alsoLater } from "#src/codeSmells/bucket/said.ts";
import {
  jsonText,
  type ListBrought,
  notBrought,
  type NotRead,
  notRead,
} from "#src/counts/today/brought.ts";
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
 * package's TypeScript and the root's, each count held to the root's list. `pnpm lists:today` brings the list down to
 * today's counts, and up only by `--raise` with an approval of it (slice-047d).
 */

export const USAGE = usageOf("codeSmells.ts");

export interface SmellsPorts {
  readonly portsAt: PortsAt;
  /** What oxlint prints of `files` at a root, by the check's own config. */
  readonly lintAt: (root: FolderPath, files: readonly RepoPath[]) => LintOutput;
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

/** What's held, what's for later, and the list it's held to. */
interface Counted<List extends CodeSmellsList | null> {
  readonly is: "counted";
  readonly held: readonly SmellSite[];
  readonly later: readonly SmellSite[];
  readonly list: List;
}
const countedAt = async <List extends CodeSmellsList | null>(
  ports: SmellsPorts,
  root: FolderPath,
  listIn: (readText: Ports["readText"]) => JsonRead<List>,
): Promise<Counted<List> | NotRead> => {
  const { readText, listPaths } = ports.portsAt(root);
  const paths = await listPaths();
  if (paths === null) return notRead(shownWords("✗ git couldn't list the root's files"));
  const list = listIn(readText);
  if (list.kind === "unusable") return notRead(shownWords(`✗ ${list.why}`));
  const read = smellsRead(ports, root, paths);
  if (read.is !== "read") return notRead(...read.lines, shownWords("code-smells ✗: not judged"));
  return {
    is: "counted",
    ...smellsParted(read.sites, list.value?.forLater ?? []),
    list: list.value,
  };
};

const listThere = (readText: Ports["readText"]) =>
  readJson(readText, LIST_FILE, codeSmellsListSchema);

export const codeSmellsRun = async (argv: Argv, ports: SmellsPorts): Promise<CheckReport> => {
  const root = rootAsked(argv);
  if (root === null) return unable([USAGE]);
  const counted = await countedAt(ports, root, listThere);
  return counted.is === "counted"
    ? alsoLater(smellsJudged(counted.held, counted.list), counted.later)
    : counted.report;
};

/** The list written at today's counts, or why it's as it was: a row that would rise with no approval, or one listed twice. */
export const codeSmellsToday: ListBrought<SmellsPorts> = async (
  { root, approval, write },
  ports,
) => {
  const counted = await countedAt<CodeSmellsList | null>(ports, root, (readText) =>
    readText(LIST_FILE) === null ? { kind: "read", value: null } : listThere(readText),
  );
  if (counted.is === "not-read") return counted.report;
  const { held, list } = counted;
  const twice = list === null ? [] : listedTwice(list);
  if (twice.length > 0) return refused(held, twice);
  const { lowered, wouldRise } = listToday(held, list);
  const next = approval === null ? lowered : listRaised(held, list, approval);
  if (next === null)
    return refused(held, [
      ...wouldRise.map((row) =>
        shownWords(`✗ ${row.package} ${row.part}: ${row.smell} would rise to ${String(row.most)}`),
      ),
      notBrought(LIST_FILE, list !== null),
    ]);
  write(jsonText(next));
  return passing(
    shownWords(`${LIST_FILE}: ${String(next.rows.length)} rows, at today's counts`),
    smellCounts(held),
  );
};
