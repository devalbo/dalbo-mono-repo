import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type CheckReport,
  failing,
  type FolderPath,
  type JsonRead,
  type Ports,
  type PortsAt,
  readJson,
  unable,
} from "dalbo-limits";
import { type Argv, rootAsked, usageOf } from "#src/codeSmells/asked.ts";
import { alsoLater } from "#src/codeSmells/bucket/said.ts";
import type { Approval } from "#src/counts/held/listsHeld.contract.ts";
import {
  jsonText,
  type ListBrought,
  notBrought,
  type NotRead,
  notRead,
} from "#src/counts/today/brought.ts";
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
 * design rule's count held to the root's list. `pnpm lists:today` brings the list down to today's counts, and up only by `--raise` with an
 * approval of it (slice-047d).
 */

export const LINT_USAGE = usageOf("lintRatchet.ts");

export interface LintPorts extends LookPorts {
  readonly portsAt: PortsAt;
}

/** What was found, and the list it's held to. */
interface Counted<List extends LintList | null> {
  readonly is: "counted";
  readonly found: Looked;
  readonly list: List;
}
const couldntLook = (why: ShownWords): readonly ShownWords[] =>
  [`✗ oxlint couldn't run, or be read: ${why}`, "lint-counts ✗: not judged"].map((line) =>
    shownWords(line),
  );

const countedAt = async <List extends LintList | null>(
  ports: LintPorts,
  root: FolderPath,
  listIn: (readText: Ports["readText"]) => JsonRead<List>,
): Promise<Counted<List> | NotRead> => {
  const { readText, listPaths } = ports.portsAt(root);
  const paths = await listPaths();
  if (paths === null) return notRead(shownWords("✗ git couldn't list the root's files"));
  const list = listIn(readText);
  if (list.kind === "unusable") return notRead(shownWords(`✗ ${list.why}`));
  try {
    return { is: "counted", found: looked(ports, root, paths), list: list.value };
  } catch (error) {
    return notRead(...couldntLook(shownWords(String(error))));
  }
};

const listThere = (readText: Ports["readText"]): JsonRead<LintList> =>
  readJson(readText, LINT_LIST_FILE, lintListSchema);

export const lintRatchetRun = async (argv: Argv, ports: LintPorts): Promise<CheckReport> => {
  const root = rootAsked(argv);
  if (root === null) return unable([LINT_USAGE]);
  const counted = await countedAt(ports, root, listThere);
  if (counted.is === "not-read") return counted.report;
  const { sites, now, later } = counted.found;
  return alsoLater(lintJudged(sites, now, counted.list), later);
};

/** The list at today's counts and measure, or null and why it's as it was. */
interface Next {
  readonly next: LintList | null;
  readonly why: readonly ShownWords[];
}
const nextOf = (
  { found: { sites, now }, list }: Counted<LintList | null>,
  approval: Approval | null,
): Next => {
  if (approval !== null)
    return { next: lintListRaised({ sites, measured: now.measured }, list, approval), why: [] };
  const { lowered, wouldRise, measuredOtherwise } = lintListToday(sites, now.measured, list);
  return {
    next: lowered,
    why: [
      ...wouldRise.map((row) =>
        shownWords(`✗ ${row.package} ${row.part}: ${row.rule} would rise to ${String(row.most)}`),
      ),
      ...measuredOtherwise,
      notBrought(LINT_LIST_FILE, list !== null),
    ],
  };
};

/** The list written at today's counts, or why it's as it was. */
export const lintToday: ListBrought<LintPorts> = async ({ root, approval, write }, ports) => {
  const counted = await countedAt<LintList | null>(ports, root, (readText) =>
    readText(LINT_LIST_FILE) === null ? { kind: "read", value: null } : listThere(readText),
  );
  if (counted.is === "not-read") return counted.report;
  const { found, list } = counted;
  const counts = lintSiteCounts(found.sites, found.now.measured);
  const twice = list === null ? [] : lintListedTwice(list);
  if (twice.length > 0) return failing(twice, counts);
  const { next, why } = nextOf(counted, approval);
  if (next === null) return failing(why, counts);
  write(jsonText(next));
  // Written all the same: the check fails until each is named.
  return { exit: 0, counts, lines: unheldLines(found.sites, found.now) };
};
