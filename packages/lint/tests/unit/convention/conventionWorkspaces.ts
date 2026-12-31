/** From bfg-mono-repo's tooling/scripts/tests/packages/conventionWorkspaces.ts at 7ce6e0de0. */
import { type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import {
  type ConventionPorts,
  configConventionsRun,
  conventionsToday,
} from "#src/convention/conventionCommand.ts";
import type { Approval } from "#src/counts/held/listsHeld.contract.ts";
import {
  type PackageTask,
  packageTaskSchema,
  type TaskRunner,
  type TasksAnswer,
} from "#src/convention/conventions.contract.ts";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";
import { broughtBy } from "#tests/helpers/lists/broughtBy.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";

/** Made-up repos config-by-convention is run over, by names that are no repo of ours: its settings, its shared files and its packages. */

/** A path or a text as a test writes it. */
type Written = Parameters<typeof shownWords>[0];
/** What a JSON file has in it here: none has a number. */
export interface Json {
  readonly [key: Written]: Written | boolean | null | Json | readonly (Written | Json)[];
}
export type Files = Readonly<Record<Written, ShownWords | null>>;

export const file = (path: Written, text: Json): Files => ({
  [path]: shownWords(JSON.stringify(text)),
});

/** A tsconfig.json as every package of the made-up repo has it. */
export const KEPT = { extends: "../../shared.json", include: ["src"] };

/** A package at `folder`: its package.json and its tsconfig.json. */
export const packageAt = (folder: Written, tsconfig: Json): Files => ({
  ...file(shownWords(`${folder}/package.json`), { name: `@t/${folder.split("/").at(-1) ?? ""}` }),
  ...file(shownWords(`${folder}/tsconfig.json`), tsconfig),
});

const SETTINGS: Json = {
  tsconfigs: ["shared.json"],
  include: ["src"],
  namedFolders: ["src"],
  sharedTasks: [
    { task: "types", in: "every" },
    { task: "slow", in: "some" },
  ],
  tests: [{ folder: "tests/slow", by: "slow" }],
  testFilesEnd: ".test.ts",
};

/** The settings file, `changed` in place of what's there. */
export const settings = (changed: Json): Files =>
  file("config-conventions.json", { ...SETTINGS, ...changed });

/** Three packages set up alike, in folders of two depths. */
export const ALIKE: Files = {
  ...settings({}),
  ...file("shared.json", { compilerOptions: { strict: true, target: "ES2025", lib: ["ES2025"] } }),
  "pnpm-workspace.yaml": shownWords("packages:\n  - tools/*\n  - apps/one\n"),
  ...packageAt("tools/saw", KEPT),
  ...packageAt("tools/file", KEPT),
  ...packageAt("apps/one", KEPT),
};

export const runs = (
  folder: Written,
  task: "types" | "slow" | "other",
  line: Written,
): PackageTask => packageTaskSchema.parse({ folder, task, runs: line });

export const TASKS = [
  runs("tools/saw", "types", "check ."),
  runs("tools/file", "types", "check ."),
  runs("apps/one", "types", "check ."),
  runs("tools/saw", "slow", "slow ."),
];

/** What a runner says that can't be asked. */
export const UNASKED: Extract<TasksAnswer, { readonly kind: "unanswered" }> = {
  kind: "unanswered",
  why: shownWords("Error: planted: it can't be asked"),
};
/** A runner in memory: in every repo, or in none, and what it's told each package runs; null where it can't be asked. */
export const runnerOf = (
  tasks: readonly PackageTask[] | null,
  is: "here" | "elsewhere",
): TaskRunner => ({
  isIn: () => is === "here",
  tasksIn: () => (tasks === null ? UNASKED : { kind: "answered", tasks }),
});

/** The approved list's file, and what each row of it has besides. */
export const LIST = "config-conventions.approved.json";
export const GIVEN = { why: "a test's", approvedBy: APPROVAL };
export const listed = (...rows: readonly Json[]): Files =>
  file(LIST, { approvedBy: [], rows: rows.map((row) => ({ ...row, ...GIVEN })) });
export const LOOSE = {
  ...ALIKE,
  ...packageAt("tools/saw", {
    extends: "../../shared.json",
    include: ["src"],
    compilerOptions: { strict: false },
  }),
};
export const OTHERWISE = runnerOf(
  [...TASKS.slice(1), runs("tools/saw", "types", "check src")],
  "here",
);

/** A list as it's written. */
export const listWritten = (approvedBy: readonly Approval[], ...rows: readonly Json[]): Json => ({
  approvedBy: approvedBy.map((one) => ({ ...one })),
  rows,
});

/** The command, the list brought to what's there, and each it wrote. */
interface Over extends ReturnType<typeof broughtBy> {
  readonly run: (
    ...argv: Parameters<typeof configConventionsRun>[0]
  ) => ReturnType<typeof configConventionsRun>;
}
/** The command over `files`, what it wrote kept. */
export const conventionsOver = (files: Files, runner: TaskRunner): Over => {
  const ports: ConventionPorts = {
    portsAt: repoOf(files, "lists"),
    runners: [{ name: shownWords("planted"), runner }],
  };
  return {
    run: (...argv) => configConventionsRun(argv, ports),
    ...broughtBy(conventionsToday, ports),
  };
};

export const at = (path: Written): FilePath => filePathSchema.parse(path);
