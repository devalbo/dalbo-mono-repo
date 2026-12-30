/** From bfg-mono-repo's tooling/scripts/src/packages/conventionCommand.ts at 7ce6e0de0. */
import { type ShownWords, shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import {
  type CheckReport,
  failing,
  type FolderPath,
  type JsonRead,
  passing,
  type PortsAt,
  readJson,
  type ReadText,
  unable,
} from "dalbo-limits";
import { type Argv, rootAsked, usageOf } from "#src/codeSmells/asked.ts";
import { judgedAt } from "#src/conventionRun/conventionJudged.ts";
import { type RunnerNamed, stopped } from "#src/conventionRun/repoSaid.ts";
import { jsonText, type ListBrought, notBrought, type NotRead } from "#src/counts/today/brought.ts";
import {
  type ConventionList,
  conventionListSchema,
  conventionsReport,
  countsIn,
  heldTo,
  type JudgedBy,
  LIST_FILE,
  listToday,
} from "./conventionCheck.ts";

/**
 * config-by-convention, `node packages/lint/bin/configConventions.ts` (slice-023f): each package's tsconfigs, tasks and
 * tests against what its repo says of itself, each difference refused or on the root's list. `pnpm lists:today` brings the
 * list down to what's there, and makes it, where there's none, with an approval of it (slice-047d).
 */

export const USAGE = usageOf("configConventions.ts");

export interface ConventionPorts {
  readonly portsAt: PortsAt;
  /** Each runner we read, by its name. */
  readonly runners: readonly RunnerNamed[];
}

/** The root's list, null where it isn't there. */
const listAt = (readText: ReadText): JsonRead<ConventionList | null> =>
  readText(LIST_FILE) === null
    ? { kind: "read", value: null }
    : readJson(readText, LIST_FILE, conventionListSchema);

/** What's found, and the list it's held to, where there's one. */
interface Held {
  readonly is: "held";
  readonly judged: JudgedBy;
  readonly list: ConventionList | null;
}
const stop = (why: ShownWords): NotRead => ({ is: "not-read", report: stopped(why).answer });
const heldAt = async (
  { portsAt, runners }: ConventionPorts,
  root: FolderPath,
): Promise<Held | NotRead> => {
  const { readText, listPaths } = portsAt(root);
  const listed = await listPaths();
  if (listed === null) return stop(shownWords("✗ git couldn't list the root's files"));
  const paths = listed.map((path) => filePathSchema.parse(path));
  const list = listAt(readText);
  if (list.kind === "unusable") return stop(shownWords(`✗ ${list.why}`));
  const judged = judgedAt({ root, readText, paths }, runners);
  return judged.kind === "stopped"
    ? { is: "not-read", report: judged.answer }
    : { is: "held", judged, list: list.value };
};

export const configConventionsRun = async (
  argv: Argv,
  ports: ConventionPorts,
): Promise<CheckReport> => {
  const root = rootAsked(argv);
  if (root === null) return unable([USAGE]);
  const held = await heldAt(ports, root);
  return held.is === "not-read"
    ? held.report
    : conventionsReport(held.judged, held.list ?? { rows: [] });
};

/** The list made, or brought down to what's there; as it was where something isn't on it. */
export const conventionsToday: ListBrought<ConventionPorts> = async (
  { root, approval, write },
  ports,
) => {
  const held = await heldAt(ports, root);
  if (held.is === "not-read") return held.report;
  const {
    judged: { findings },
    list,
  } = held;
  const next = listToday(findings, list, approval);
  const refused = heldTo(findings, next ?? { rows: [] }).refused.map(({ words }) => words);
  if (next === null && refused.length === 0)
    return passing(shownWords(`${LIST_FILE}: not there, and nothing to list`), []);
  if (next === null || refused.length > 0)
    return failing(
      [
        ...refused,
        next === null
          ? notBrought(LIST_FILE, false)
          : shownWords(
              `✗ ${LIST_FILE} is as it was: put each right, or add its row, with why and an approval of it`,
            ),
      ],
      countsIn(findings),
    );
  write(jsonText(next));
  return passing(shownWords(`${LIST_FILE}: ${String(next.rows.length)} rows`), countsIn(findings));
};
