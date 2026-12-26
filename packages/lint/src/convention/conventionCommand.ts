/** From bfg-mono-repo's tooling/scripts/src/packages/conventionCommand.ts at 7ce6e0de0. */
import { parseArgs } from "node:util";
import { type CheckExit, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import {
  type FileText,
  fileTextSchema,
  type FolderPath,
  folderPathSchema,
  type Ports,
  type PortsAt,
  readJson,
} from "dalbo-limits";
import { z } from "zod";
import {
  approvedBySchema,
  type ConventionList,
  conventionListSchema,
  conventionsReport,
  heldTo,
  LIST_FILE,
  listToday,
} from "./conventionCheck.ts";
import type { ConventionFinding } from "./conventionFindings.ts";
import { tsconfigsFound } from "./conventionReading.ts";
import type { Conventions, PackageTask, TaskRunner } from "./conventions.contract.ts";
import {
  conventionsAt,
  judgedOf,
  notJudgedNotes,
  settingsForNothing,
} from "./conventionSettings.ts";
import { workspaceFolders } from "./conventionWorkspace.ts";
import { taskDifferences, taskFindings, tasksNotListed } from "./taskDifferences.ts";
import { testsNotRun } from "./testsRun.ts";

/**
 * config-by-convention, `node packages/lint/bin/configConventions.ts` (slice-023f): each package's tsconfigs, tasks and
 * tests against what its repo says of itself, each difference refused or on the root's list; or, with `--today`, the list
 * brought down to what's there, and made, where there's none, with the words that approve it.
 */

export const USAGE = shownWords(
  'usage: node packages/lint/bin/configConventions.ts [--today [--approved-by "<who, when, in their words>"]] [<root>]',
);

/** What the command says, and its exit: 0 as it should be, 1 not, 2 when git or the task runner couldn't be asked. */
export interface Answer {
  readonly exit: CheckExit;
  readonly lines: readonly ShownWords[];
}

export interface ConventionPorts {
  readonly portsAt: PortsAt;
  /** Each runner we read, by its name. */
  readonly runners: readonly { readonly name: ShownWords; readonly runner: TaskRunner }[];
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

const argvSchema = z.array(z.string());
type Argv = Readonly<z.input<typeof argvSchema>>;

const askedOf = (argv: Argv): Asked | null => {
  const { values, positionals } = parseArgs({
    args: [...argv],
    options: { today: { type: "boolean" }, "approved-by": { type: "string" } },
    allowPositionals: true,
    strict: false,
  });
  return askedSchema.safeParse({ values: { ...values }, positionals }).data ?? null;
};

const NOT_JUDGED = shownWords("config-by-convention ✗: not judged");

/** What stood in the way of judging. */
interface Stopped {
  readonly kind: "stopped";
  readonly answer: Answer;
}
const stopped = (exit: CheckExit, ...lines: readonly ShownWords[]): Stopped => ({
  kind: "stopped",
  answer: { exit, lines: [...lines, NOT_JUDGED] },
});

type TasksRead = { readonly kind: "read"; readonly tasks: readonly PackageTask[] } | Stopped;

/** What each package runs, by the runner that's in the repo; asked only where the repo has said something of its tasks. */
const tasksAt = (
  root: FolderPath,
  { sharedTasks, tests }: Conventions,
  runners: ConventionPorts["runners"],
): TasksRead => {
  if (sharedTasks.length + tests.length === 0) return { kind: "read", tasks: [] };
  const at = filePathSchema.parse(root);
  const found = runners.find(({ runner }) => runner.isIn(at));
  if (found === undefined)
    return stopped(
      1,
      shownWords(
        `✗ config-conventions.json lists tasks, and what runs them here isn't one that's read, which are: ${runners.map(({ name }) => name).join(", ")}`,
      ),
    );
  try {
    return { kind: "read", tasks: found.runner.tasksIn(at) };
  } catch (error) {
    return stopped(
      2,
      shownWords(`✗ ${found.name} couldn't say what each package runs: ${String(error)}`),
    );
  }
};

/** What a repo was judged by, once all of it could be read. */
interface Judged {
  readonly kind: "judged";
  readonly folders: readonly FilePath[];
  readonly findings: readonly ConventionFinding[];
  readonly notes: readonly ShownWords[];
}

/** Every finding, or why it stopped. */
const judgedAt = (
  asked: Asked,
  readText: Ports["readText"],
  paths: readonly FilePath[],
  runners: ConventionPorts["runners"],
): Judged | Stopped => {
  const read = conventionsAt(readText);
  if (read.kind === "unusable") return stopped(1, shownWords(`✗ ${read.why}`));
  const conventions = read.value;
  const workspace = workspaceFolders({ readText, paths });
  if (workspace.kind === "refused") return stopped(1, workspace.why);
  const ran = tasksAt(asked.root, conventions, runners);
  if (ran.kind === "stopped") return ran;
  const { tasks } = ran;
  const nothing = settingsForNothing(workspace.folders, conventions, tasks);
  const folders = judgedOf(workspace.folders, conventions);
  const tsconfigs = tsconfigsFound(
    { readText, paths, folders: workspace.folders },
    folders,
    conventions,
  );
  const unread = [...nothing, ...tsconfigs.unreadable];
  if (folders.length === 0) return stopped(1, ...unread, shownWords("✗ no package to judge"));
  if (unread.length > 0) return stopped(1, ...unread);
  const { sharedTasks } = conventions;
  return {
    kind: "judged",
    folders,
    findings: [
      ...tsconfigs.findings,
      ...taskFindings(taskDifferences(folders, sharedTasks, tasks)),
      ...testsNotRun(conventions, { folders, paths }, tasks),
    ],
    notes: [
      ...(sharedTasks.length === 0 ? [] : tasksNotListed(folders, sharedTasks, tasks)),
      ...notJudgedNotes(conventions),
    ],
  };
};

/** The list made, or brought down to what's there; as it was where something isn't on it. */
const broughtToday = (
  { root, approvedBy }: Asked,
  findings: readonly ConventionFinding[],
  list: ConventionList | null,
  writeList: ConventionPorts["writeList"],
): Answer => {
  if (list !== null && approvedBy !== null) return { exit: 1, lines: [USAGE] };
  const next = listToday(findings, list, approvedBy);
  const refused = heldTo(findings, next ?? { rows: [] }).refused.map(({ words }) => words);
  if (next === null || refused.length > 0)
    return {
      exit: 1,
      lines: [
        ...refused,
        shownWords(
          list === null && next === null
            ? `✗ ${LIST_FILE} isn't there: --today --approved-by "<words>" makes it`
            : `✗ ${LIST_FILE} is as it was: put each right, or add its row, with why and the words approving it`,
        ),
      ],
    };
  writeList(root, fileTextSchema.parse(`${JSON.stringify(next, null, 2)}\n`));
  return { exit: 0, lines: [shownWords(`${LIST_FILE}: ${String(next.rows.length)} rows`)] };
};

export const configConventionsRun = (
  argv: Argv,
  { portsAt, runners, writeList }: ConventionPorts,
): Answer => {
  const asked = askedOf(argv);
  if (asked === null) return { exit: 1, lines: [USAGE] };
  const { readText, listPaths } = portsAt(asked.root);
  const listed = listPaths();
  if (listed === null) return stopped(2, shownWords("✗ git couldn't list the root's files")).answer;
  const paths = listed.map((path) => filePathSchema.parse(path));
  const none = readText(LIST_FILE) === null;
  const list = readJson(readText, LIST_FILE, conventionListSchema);
  if (list.kind === "unusable" && !none) return stopped(1, shownWords(`✗ ${list.why}`)).answer;
  const judged = judgedAt(asked, readText, paths, runners);
  if (judged.kind === "stopped") return judged.answer;
  const rows = list.kind === "read" ? list.value : null;
  if (asked.today) return broughtToday(asked, judged.findings, rows, writeList);
  const { passed, lines } = conventionsReport(
    judged.folders,
    judged.findings,
    rows ?? { rows: [] },
    judged.notes,
  );
  return { exit: passed ? 0 : 1, lines };
};
