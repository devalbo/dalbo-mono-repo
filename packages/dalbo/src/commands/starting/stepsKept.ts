import { factId, runIdSchema, type SliceId, targetsFreeTextSchema } from "dalbo-facts";
import type { StepsRunning } from "#src/commands/starting/runSteps.ts";
import type { Context } from "#src/adapters/ports.ts";
import { commandWords } from "#src/catalog/said.ts";
import { cliWordSchema, type Usage } from "#src/cli/words.ts";
import {
  endedRow,
  type LineAt,
  lineAtSchema,
  stageRow,
  startedRow,
  type Stopped,
} from "#src/commands/cmd/blockRows.ts";
import type { SomeFacts } from "#src/commands/signing.ts";
import type { Writer } from "#src/commands/storeAccess.ts";
import { conditionsOf } from "#src/recording/conditions.ts";
import { type CommandLine, commandLineSchema, quoted } from "#src/recording/typed.ts";
import type { StartStep, StepsDone } from "dalbo-version-control";

/** A start's steps as they're kept (slice-044, Design 10): a `command-block` run, a line a step that was run, as `dalbo cmd` keeps its own. */

const lineOf = (step: StartStep): CommandLine =>
  commandLineSchema.parse(
    (step.does === "run" ? [step.program, ...step.words] : ["write", step.path])
      .map((word) => quoted(cliWordSchema.parse(word)))
      .join(" "),
  );

/** What keeps the steps' times as they go, and gives their rows once it's known how they ended. */
export interface StepsKept {
  readonly began: StepsRunning["began"];
  readonly rows: (
    writer: Pick<Writer, "me" | "repoId" | "root">,
    done: StepsDone,
  ) => Promise<SomeFacts>;
}

export const stepsKept = (ctx: Context, slice: SliceId, usage: Usage): StepsKept => {
  const startedAt = ctx.now();
  const lines: CommandLine[] = [];
  const stages: ((runId: Parameters<typeof stageRow>[0]) => ReturnType<typeof stageRow>)[] = [];
  const stage = (at: LineAt, progress: Parameters<typeof stageRow>[2]): void => {
    const ms = ctx.now();
    stages.push((runId) => stageRow(runId, at, progress, ms));
  };
  return {
    began: (step) => {
      const at = lineAtSchema.parse(lines.push(lineOf(step)));
      stage(at, "stage-started");
      return (passed) => {
        stage(at, passed ? "stage-passed" : "stage-failed");
      };
    },
    rows: async ({ me, repoId, root }, done) => {
      const endedAt = ctx.now();
      const words = [`${commandWords("slice start")} ${slice}`, "--", ...lines];
      const { machineName } = await conditionsOf(ctx, usage);
      const started = await startedRow(ctx, {
        place: { repoId, root },
        cwd: root,
        startedAt,
        targets: targetsFreeTextSchema.parse(
          words.map((word) => quoted(cliWordSchema.parse(word))).join(" "),
        ),
        machineName,
      });
      const id = await factId(started, me);
      const runId = runIdSchema.parse(id);
      const last = lines.at(-1);
      const stopped: Stopped | null =
        done.is === "stopped" && last !== undefined
          ? { at: lineAtSchema.parse(lines.length), line: last, code: 1 }
          : null;
      return [
        started,
        ...stages.map((row) => row(runId)),
        endedRow(runId, startedAt, stopped, null, endedAt),
      ];
    },
  };
};
