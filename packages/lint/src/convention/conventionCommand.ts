/** From bfg-mono-repo's tooling/scripts/src/packages/conventionCommand.ts at 7ce6e0de0. */
import { parseArgs } from "node:util";
import { type Inferred, shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import {
  type CheckReport,
  failing,
  type FileText,
  fileTextSchema,
  type FolderPath,
  folderPathSchema,
  type JsonRead,
  passing,
  type PortsAt,
  readJson,
  type ReadText,
  unable,
} from "dalbo-limits";
import { z } from "zod";
import { judgedAt } from "#src/conventionRun/conventionJudged.ts";
import { type RunnerNamed, stopped } from "#src/conventionRun/repoSaid.ts";
import {
  approvedBySchema,
  type ConventionList,
  conventionListSchema,
  conventionsReport,
  countsIn,
  heldTo,
  LIST_FILE,
  listToday,
} from "./conventionCheck.ts";
import type { Argv } from "#src/codeSmells/asked.ts";
import type { ConventionFinding } from "./conventionFindings.ts";

/**
 * config-by-convention, `node packages/lint/bin/configConventions.ts` (slice-023f): each package's tsconfigs, tasks and
 * tests against what its repo says of itself, each difference refused or on the root's list; or, with `--today`, the list
 * brought down to what's there, and made, where there's none, with the words that approve it.
 */

export const USAGE = shownWords(
  'usage: node packages/lint/bin/configConventions.ts [--today [--approved-by "<who, when, in their words>"]] [<root>] [--json]',
);

export interface ConventionPorts {
  readonly portsAt: PortsAt;
  /** Each runner we read, by its name. */
  readonly runners: readonly RunnerNamed[];
  readonly writeList: (root: FolderPath, text: FileText) => void;
}

const askedSchema = z
  .object({
    values: z.strictObject({
      today: z.boolean().default(false),
      "approved-by": approvedBySchema.optional(),
    }),
    positionals: z.array(folderPathSchema).max(1),
  })
  .refine(({ values }) => values.today || values["approved-by"] === undefined)
  .transform(({ values, positionals }) => ({
    today: values.today,
    approvedBy: values["approved-by"] ?? null,
    root: positionals[0] ?? folderPathSchema.parse("."),
  }));
type Asked = Inferred<typeof askedSchema>;

const askedOf = (argv: Argv): Asked | null => {
  const { values, positionals } = parseArgs({
    args: [...argv],
    options: { today: { type: "boolean" }, "approved-by": { type: "string" } },
    allowPositionals: true,
    strict: false,
  });
  return askedSchema.safeParse({ values: { ...values }, positionals }).data ?? null;
};

/** What's found, and the list it's held to, where there's one. */
interface Held {
  readonly findings: readonly ConventionFinding[];
  readonly list: ConventionList | null;
}

/** The list made, or brought down to what's there; as it was where something isn't on it. */
const broughtToday = (
  { root, approvedBy }: Asked,
  { findings, list }: Held,
  writeList: ConventionPorts["writeList"],
): CheckReport => {
  if (list !== null && approvedBy !== null) return unable([USAGE]);
  const next = listToday(findings, list, approvedBy);
  const refused = heldTo(findings, next ?? { rows: [] }).refused.map(({ words }) => words);
  if (next === null || refused.length > 0)
    return failing(
      [
        ...refused,
        shownWords(
          list === null && next === null
            ? `✗ ${LIST_FILE} isn't there: --today --approved-by "<words>" makes it`
            : `✗ ${LIST_FILE} is as it was: put each right, or add its row, with why and the words approving it`,
        ),
      ],
      countsIn(findings),
    );
  writeList(root, fileTextSchema.parse(`${JSON.stringify(next, null, 2)}\n`));
  return passing(shownWords(`${LIST_FILE}: ${String(next.rows.length)} rows`), countsIn(findings));
};

/** The root's list, null where it isn't there. */
const listAt = (readText: ReadText): JsonRead<Held["list"]> =>
  readText(LIST_FILE) === null
    ? { kind: "read", value: null }
    : readJson(readText, LIST_FILE, conventionListSchema);

export const configConventionsRun = (
  argv: Argv,
  { portsAt, runners, writeList }: ConventionPorts,
): CheckReport => {
  const asked = askedOf(argv);
  if (asked === null) return unable([USAGE]);
  const { readText, listPaths } = portsAt(asked.root);
  const listed = listPaths();
  if (listed === null) return stopped(shownWords("✗ git couldn't list the root's files")).answer;
  const paths = listed.map((path) => filePathSchema.parse(path));
  const list = listAt(readText);
  if (list.kind === "unusable") return stopped(shownWords(`✗ ${list.why}`)).answer;
  const judged = judgedAt({ root: asked.root, readText, paths }, runners);
  if (judged.kind === "stopped") return judged.answer;
  return asked.today
    ? broughtToday(asked, { findings: judged.findings, list: list.value }, writeList)
    : conventionsReport(judged, list.value ?? { rows: [] });
};
