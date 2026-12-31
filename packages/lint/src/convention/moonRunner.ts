import { counted, defaultBranded, type Inferred, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import type { FileText } from "dalbo-limits";
import { z } from "zod";
import {
  conventionTaskSchema,
  type PackageTask,
  type TaskRunner,
  type TasksAnswer,
  taskRunsSchema,
} from "./conventions.contract.ts";

/** moon, as a `TaskRunner` (slice-023f, Design 9): what `moon query projects` prints, each task as moon settles it. */

const wordSchema = defaultBranded("MoonWord", z.string()).schema();
const optionsSchema = z.looseObject({
  allowFailure: z.boolean(),
  expectFailure: z.boolean(),
  retryCount: counted("how many times more moon tries a task", z.int().nonnegative()),
  runInCI: z.union([z.boolean(), wordSchema]),
});
const taskSchema = z.looseObject({
  command: wordSchema,
  args: z.array(wordSchema).default([]),
  script: wordSchema.nullish(),
  env: z.record(wordSchema, wordSchema.nullable()).nullish(),
  options: optionsSchema,
});
type MoonTask = Inferred<typeof taskSchema>;
const answerSchema = z.looseObject({
  projects: z.array(
    z.looseObject({
      source: filePathSchema,
      /** Not there for a project that has none. */
      tasks: z.record(conventionTaskSchema, taskSchema).default({}),
    }),
  ),
});

/** moon's word for a task that does nothing. */
const NOTHING = "noop";

/** Whatever changes whether a failure counts, in words: its line is the same and its check isn't. */
const letBy = ({ options }: MoonTask) => [
  ...(options.allowFailure ? ["(its failure is let by)"] : []),
  ...(options.expectFailure ? ["(it's to fail)"] : []),
  ...(options.retryCount === 0 ? [] : [`(tried ${String(options.retryCount)} times more)`]),
  ...(options.runInCI === true ? [] : [`(run in CI: ${String(options.runInCI)})`]),
];

const runsOf = (task: MoonTask) =>
  taskRunsSchema.parse(
    [
      ...Object.entries(task.env ?? {})
        .toSorted(([one], [other]) => one.localeCompare(other))
        .map(([name, value]) => `${name}=${value ?? ""}`),
      ...(typeof task.script === "string" ? [task.script] : [task.command, ...task.args]),
      ...letBy(task),
    ].join(" "),
  );

/** Every task moon's answer has, but those that only wait for others. */
const moonTasksIn = (printed: FileText): readonly PackageTask[] =>
  answerSchema.parse(JSON.parse(printed)).projects.flatMap(({ source, tasks }) =>
    Object.entries(tasks)
      .filter(([, { command }]) => command !== NOTHING)
      .map(([task, each]) => ({
        folder: source,
        task: conventionTaskSchema.parse(task),
        runs: runsOf(each),
      })),
  );

export interface MoonPorts {
  readonly isIn: (root: FilePath) => boolean;
  /** What `moon query projects` prints at a root, or why moon couldn't say, in its own words. */
  readonly projects: (root: FilePath) => MoonAnswer;
}
type Unanswered = Extract<TasksAnswer, { readonly kind: "unanswered" }>;
export type MoonAnswer = { readonly kind: "printed"; readonly text: FileText } | Unanswered;

/** The tasks in what moon printed; one that isn't as moon's is known to be is no answer. */
const answerIn = (text: FileText): TasksAnswer => {
  try {
    return { kind: "answered", tasks: moonTasksIn(text) };
  } catch (error) {
    return { kind: "unanswered", why: shownWords(String(error)) };
  }
};

export const moonRunner = ({ isIn, projects }: MoonPorts): TaskRunner => ({
  isIn,
  tasksIn: (root) => {
    const said = projects(root);
    return said.kind === "printed" ? answerIn(said.text) : said;
  },
});
