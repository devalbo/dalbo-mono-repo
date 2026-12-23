import { shownWords } from "dalbo-brands";
import { type Context, toolArgSchema, toolSchema } from "../../adapters/ports.ts";
import { type FilePath } from "../../facts/basics/paths.ts";
import { type CliWord, cliWordSchema, type Usage } from "../../cli/words.ts";
import { factId } from "../../facts/factId.ts";
import {
  cacheIgnoredSchema,
  commitSchema,
  durationMsSchema,
  errorFreeTextSchema,
  type RunId,
  runIdSchema,
  stageNameSchema,
  mostOf,
  targetsFreeTextSchema,
  timestampSchema,
  worktreeNameSchema,
} from "../../facts/kinds/brands.ts";
import type { DalboFacts, FactOf } from "../../facts/schema.ts";
import type { RepoId } from "../../facts/storeWhere.ts";
import { type Conditions, conditionsOf } from "../../recording/conditions.ts";
import { commandRow } from "../../recording/row.ts";
import { scrubLine, scrubText, WITHHELD } from "../../recording/scrub.ts";
import { type CommandLine, quoted } from "../../recording/typed.ts";
import { type CommandResult, succeeded } from "../result.ts";
import { signAndWriteWith } from "../signing.ts";
import { placeOf, type WriteArgs } from "../storeAccess.ts";
import type { Block, BlockLine, Step } from "./block.ts";

/**
 * A block run (slice-013a, Designs 6 and 11; implementation, chosen 8 and 9): a `command-block`
 * run, each line a stage, `line-1` on, stopping at the first that fails, as `&&` would. Its rows go
 * in one write when it ends, with `cmd`'s own; each dalbo line's `commandRan` names the run.
 */

/** How dalbo runs a line's own words: `runCli`, given by the command line, which holds it. */
export type RunLine = (ctx: Context, words: readonly CliWord[], cwd: FilePath) => Promise<number>;

/** Where a block stopped: the line, by its count from 1, and what it exited with. */
export interface Stopped {
  readonly at: number;
  readonly line: CommandLine;
  readonly code: number;
}

/** What a block's run is told: the usage its rows name, and how a dalbo line runs. */
export interface BlockRunning {
  readonly usage: Usage;
  readonly runLine: RunLine;
}

/** What a block run needs to hand each line: the run's id, its repo, its conditions. */
interface InRun {
  readonly runId: RunId;
  readonly repoId: RepoId;
  readonly conditions: Conditions;
  readonly running: BlockRunning;
}

const timeOf = (ms: number) => timestampSchema.parse(new Date(ms).toISOString());

/** The commit where git isn't asked: under `TEST_DALBO_STORE_DIR`, as dalbo's version is. */
const NO_COMMIT = commitSchema.parse("0".repeat(40));

/**
 * The block as its run keeps it (`targetsTyped`): its id, then each line, scrubbed (slice-012a), never
 * cut (A4); lines a scrub took past the brand's most, though they came in within it, as A2 keeps
 * positionals: one `<withheld>`.
 */
const targetsOf = (block: Block) => {
  const lines = [block.name, "--", ...block.lines.map(({ line }) => scrubLine(line))]
    .map((word) => quoted(cliWordSchema.parse(word)))
    .join(" ");
  return targetsFreeTextSchema.parse(
    lines.length <= mostOf(targetsFreeTextSchema) ? lines : `${block.name} -- ${WITHHELD}`,
  );
};

/** A line's stage reached. */
const stageRow = (
  runId: RunId,
  at: number,
  progress: FactOf<DalboFacts, "runStageReached">["stageProgress"],
  ms: number,
): FactOf<DalboFacts, "runStageReached"> => ({
  type: "runStageReached",
  atTime: timeOf(ms),
  runId,
  stageName: stageNameSchema.parse(`line-${String(at)}`),
  stageProgress: progress,
});

/** A git line run in `folder`: what it printed passed on, and its `commandRan`, by git's words. */
const gitLine = async (ctx: Context, words: readonly CliWord[], folder: FilePath, run: InRun) => {
  const startedAt = ctx.now();
  const output = await ctx.processes.run(
    toolSchema.parse("git"),
    words.map((word) => toolArgSchema.parse(word)),
    folder,
  );
  if (output.stdout.trim() !== "") ctx.print(shownWords(output.stdout.trimEnd()));
  if (output.stderr.trim() !== "") ctx.printError(shownWords(output.stderr.trimEnd()));
  const row = commandRow(
    {
      name: null,
      options: null,
      read: false,
      words,
      usage: run.running.usage,
      why: null,
      program: "git",
      inRun: run.runId,
    },
    { outcome: output.code === 0 ? "done" : "failed", refusalCode: null },
    { startedAt, at: ctx.now() },
    run.repoId,
    run.conditions,
  );
  return { code: output.code, rows: [row] };
};

/**
 * Whether a `cd` can go there, said when it can't: a file there isn't a folder (slice-012b, item 94);
 * asked when the block comes to it, since an earlier line may make it (`git worktree add`).
 */
const folderThere = async (ctx: Context, folder: FilePath): Promise<boolean> => {
  if (await ctx.files.isFolder(folder)) return true;
  const file = await ctx.files.exists(folder);
  ctx.printError(
    shownWords(file ? `dalbo: ${folder} isn't a folder` : `dalbo: no folder ${folder}`),
  );
  return false;
};

/** A line's step run: its exit, the folder the lines after it run in, and any rows it makes. */
const stepRun = async (ctx: Context, step: Step, folder: FilePath, run: InRun) => {
  const none: readonly FactOf<DalboFacts>[] = [];
  if (step.kind === "echo") {
    ctx.print(shownWords(step.words.join(" ")));
    return { code: 0, folder, rows: none };
  }
  if (step.kind === "cd") {
    const there = await folderThere(ctx, step.folder);
    return { code: there ? 0 : 1, folder: there ? step.folder : folder, rows: none };
  }
  if (step.kind === "git") return { ...(await gitLine(ctx, step.words, folder, run)), folder };
  const { recording: _own, ...bare } = ctx;
  return {
    code: await run.running.runLine({ ...bare, inRun: run.runId }, step.words, folder),
    folder,
    rows: none,
  };
};

/** The lines run in turn from `cwd`, each a stage, to the first that fails; how far they got. */
const linesRun = async (ctx: Context, cwd: FilePath, lines: readonly BlockLine[], run: InRun) => {
  const rows: FactOf<DalboFacts>[] = [];
  let folder = cwd;
  for (const [index, { line, step }] of lines.entries()) {
    const at = index + 1;
    rows.push(stageRow(run.runId, at, "stage-started", ctx.now()));
    try {
      const ran = await stepRun(ctx, step, folder, run);
      folder = ran.folder;
      rows.push(
        ...ran.rows,
        stageRow(run.runId, at, ran.code === 0 ? "stage-passed" : "stage-failed", ctx.now()),
      );
      if (ran.code !== 0) return { rows, stopped: { at, line, code: ran.code }, thrown: null };
    } catch (error) {
      rows.push(stageRow(run.runId, at, "stage-failed", ctx.now()));
      return { rows, stopped: { at, line, code: 1 }, thrown: { error } };
    }
  }
  return { rows, stopped: null, thrown: null };
};

/** A block's outcome: a line couldn't run at all, one failed, or every one passed. */
const outcomeOf = (
  stopped: Stopped | null,
  thrown: { readonly error: unknown } | null,
): FactOf<DalboFacts, "runEnded">["runOutcome"] => {
  if (thrown !== null) return "unable-to-run";
  return stopped === null ? "every-stage-passed" : "failed-at-a-stage";
};

/** How the run ended: every line passed, failed at one, or a line couldn't run at all. */
const endedRow = (
  runId: RunId,
  startedAt: number,
  stopped: Stopped | null,
  thrown: { readonly error: unknown } | null,
  ms: number,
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

/**
 * Runs the block from `cwd`, as `args`' author, and writes its run: where it stopped, or null when
 * every line passed. A line that throws is written as `unable-to-run`, then thrown on.
 */
export const runBlock = async (
  ctx: Context,
  cwd: FilePath,
  block: Block,
  args: WriteArgs,
  running: BlockRunning,
): Promise<CommandResult<Stopped | null>> => {
  const place = await placeOf(ctx, cwd, args);
  if (!place.success) return place;
  const { me, repoId, root } = place.data;
  const startedAt = ctx.now();
  const conditions = await conditionsOf(ctx, running.usage);
  const started: FactOf<DalboFacts, "runStarted"> = {
    type: "runStarted",
    repoId,
    atTime: timeOf(startedAt),
    runKind: "command-block",
    aboutKind: null,
    aboutId: null,
    atCommit: ctx.env.testStoreDir === null ? await ctx.code.head(cwd) : NO_COMMIT,
    stagesLocation: null,
    stagesBlob: null,
    targetsTyped: targetsOf(block),
    cacheIgnored: cacheIgnoredSchema.parse(false),
    machineName: conditions.machineName,
    worktreeName: worktreeNameSchema.parse(root.slice(root.lastIndexOf("/") + 1)),
  };
  const runId = runIdSchema.parse(await factId(started, me));
  const run: InRun = { runId, repoId, conditions, running };
  const { rows, stopped, thrown } = await linesRun(ctx, cwd, block.lines, run);
  const ended = endedRow(runId, startedAt, stopped, thrown, ctx.now());
  const written = await signAndWriteWith(ctx, cwd, args, () =>
    Promise.resolve(succeeded({ facts: [started, ...rows, ended] as const, extra: null })),
  );
  if (thrown !== null) throw thrown.error;
  return written.success ? succeeded(stopped) : written;
};
