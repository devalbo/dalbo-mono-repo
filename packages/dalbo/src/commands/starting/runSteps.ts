import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type Commit, filePathSchema, type FileText, whyOf } from "dalbo-facts";
import type { Files } from "#src/adapters/filesPort.ts";
import { type Processes, toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import {
  type DoSteps,
  type StartStep,
  type StepsDone,
  stepSaidFreeTextSchema,
} from "./startSteps.contract.ts";

type Ran = Extract<StepsDone, { is: "ran" }>;

/** What running a start's steps needs besides the steps. */
export interface StepsRunning {
  readonly run: Processes["run"];
  readonly writeText: Files["writeText"];
  /** The plan's text, which its step names by hash alone; null for a start with none. */
  readonly planText: FileText | null;
  /** What an earlier try had done, not done again. */
  readonly already: Ran["already"];
  readonly from: Commit;
  /** Told as each step that's run begins, and what it's to be told as it ends: whether it passed. */
  readonly began: (step: StartStep) => (passed: boolean) => void;
}

/** One step done: why it failed, in the program's own words, or null. */
const failedBy = async (
  { run, writeText, planText }: StepsRunning,
  step: StartStep,
): Promise<ShownWords | null> => {
  if (step.does === "write") {
    if (planText === null) return shownWords(`no text for ${step.path}`);
    await writeText(filePathSchema.parse(join(step.at, step.path)), planText);
    return null;
  }
  const { code, stdout, stderr } = await run(
    toolSchema.parse(step.program),
    step.words.map((word) => toolArgSchema.parse(word)),
    step.at,
    null,
    step.given,
  );
  if (code === 0) return null;
  const said = [stderr, stdout].map((words) => words.trim()).find((words) => words !== "");
  return shownWords(said ?? `${step.program} ended ${String(code)}`);
};

/**
 * Takes a start's steps by running them (slice-044, Design 3): each in turn, but those an earlier try had done, to the first
 * that fails. It removes nothing, so run again as typed it goes on from there. Handed over by `slice start --in` alone.
 */
export const runSteps =
  (running: StepsRunning): DoSteps =>
  async (steps) => {
    const { already, from, began } = running;
    const done: ReadonlySet<StartStep["kind"] | Ran["already"][number]> = new Set(already);
    for (const step of steps.filter(({ kind }) => !done.has(kind))) {
      const ended = began(step);
      const failed = await failedBy(running, step).catch(whyOf);
      ended(failed === null);
      if (failed !== null)
        return { is: "stopped", at: step.kind, said: stepSaidFreeTextSchema.parse(failed) };
    }
    return { is: "ran", already, from };
  };
