import { defaultBranded, type Inferred } from "dalbo-brands";
import {
  cacheIgnoredSchema,
  commitSchema,
  type DalboFacts,
  durationMsSchema,
  errorFreeTextSchema,
  type FactOf,
  type FilePath,
  type RunId,
  stageNameSchema,
  type targetsFreeTextSchema,
  timestampSchema,
  worktreeNameSchema,
} from "dalbo-facts";
import { z } from "zod";
import type { Context } from "#src/adapters/ports.ts";
import type { Writer } from "#src/commands/storeAccess.ts";
import type { Conditions } from "#src/recording/conditions.ts";
import type { Refuse } from "#src/recording/run.ts";
import { scrubText } from "#src/recording/scrub.ts";
import type { CommandLine } from "#src/recording/typed.ts";

/** The rows a run of lines keeps, `dalbo cmd`'s and a start's by `--in` (slice-044, Design 10): a stage a line, and how it ended. */

/** A time as the clock gives it, in milliseconds. */
type Ms = ReturnType<Context["now"]>;

/** Which line of a run, counted from 1. */
export const lineAtSchema = defaultBranded("LineAt", z.int().min(1)).schema();
export type LineAt = Inferred<typeof lineAtSchema>;

/** Where a block stopped: the line, by its count from 1, and what it exited with. */
export interface Stopped {
  readonly at: LineAt;
  readonly line: CommandLine;
  readonly code: ReturnType<Refuse>;
}

const timeOf = (ms: Ms) => timestampSchema.parse(new Date(ms).toISOString());

/** The commit where git isn't asked: under `TEST_DALBO_STORE_DIR`, as dalbo's version is. */
const NO_COMMIT = commitSchema.parse("0".repeat(40));

/** What a run's first row says of it: when, what its lines were, where, and on which machine. */
interface RunBegun extends Pick<Conditions, "machineName"> {
  readonly place: Pick<Writer, "repoId" | "root">;
  readonly cwd: FilePath;
  readonly startedAt: Ms;
  readonly targets: Inferred<typeof targetsFreeTextSchema>;
}

/** A run of lines begun. */
export const startedRow = async (
  ctx: Context,
  { place, cwd, startedAt, targets, machineName }: RunBegun,
): Promise<FactOf<DalboFacts, "runStarted">> => {
  const atCommit = await (ctx.env.testStoreDir === null ? ctx.workingFolder.at(cwd) : NO_COMMIT);
  return {
    type: "runStarted",
    repoId: place.repoId,
    atTime: timeOf(startedAt),
    runKind: "command-block",
    aboutKind: null,
    aboutId: null,
    atCommit,
    stagesLocation: null,
    stagesBlob: null,
    targetsTyped: targets,
    cacheIgnored: cacheIgnoredSchema.parse(false),
    machineName,
    worktreeName: worktreeNameSchema.parse(place.root.slice(place.root.lastIndexOf("/") + 1)),
  };
};

/** A line's stage reached. */
export const stageRow = (
  runId: RunId,
  at: LineAt,
  progress: FactOf<DalboFacts, "runStageReached">["stageProgress"],
  ms: Ms,
): FactOf<DalboFacts, "runStageReached"> => ({
  type: "runStageReached",
  atTime: timeOf(ms),
  runId,
  stageName: stageNameSchema.parse(`line-${String(at)}`),
  stageProgress: progress,
});

/** A block's outcome: a line couldn't run at all, one failed, or every one passed. */
const outcomeOf = (
  stopped: Stopped | null,
  thrown: { readonly error: unknown } | null,
): FactOf<DalboFacts, "runEnded">["runOutcome"] => {
  if (thrown !== null) return "unable-to-run";
  return stopped === null ? "every-stage-passed" : "failed-at-a-stage";
};

/** How the run ended: every line passed, failed at one, or a line couldn't run at all. */
export const endedRow = (
  runId: RunId,
  startedAt: Ms,
  stopped: Stopped | null,
  thrown: { readonly error: unknown } | null,
  ms: Ms,
): FactOf<DalboFacts, "runEnded"> => ({
  type: "runEnded",
  atTime: timeOf(ms),
  runId,
  runOutcome: outcomeOf(stopped, thrown),
  failedAtStage:
    thrown === null && stopped !== null
      ? stageNameSchema.parse(`line-${String(stopped.at)}`)
      : null,
  errorMessage:
    thrown === null
      ? null
      : errorFreeTextSchema.parse(scrubText(String(thrown.error)).slice(0, 20_000)),
  durationMs: durationMsSchema.parse(Math.max(0, Math.round(ms - startedAt))),
  savedByCacheMs: null,
  reportLocation: null,
  reportBlob: null,
});
