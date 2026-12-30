import { shownWords } from "dalbo-brands";
import { type Context, toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import {
  exitCodeSchema,
  type FilePath,
  factId,
  type RunId,
  runIdSchema,
  mostOf,
  targetsFreeTextSchema,
  type DalboFacts,
  type FactOf,
  type RepoId,
} from "dalbo-facts";
import { type CliWord, cliWordSchema, type Usage } from "#src/cli/words.ts";
import { type Conditions, conditionsOf } from "#src/recording/conditions.ts";
import type { Refuse } from "#src/recording/run.ts";
import { commandRow } from "#src/recording/row.ts";
import { scrubLine, WITHHELD } from "#src/recording/scrub.ts";
import { quoted } from "#src/recording/typed.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { writeSigned } from "#src/commands/signed/signedCommand.ts";
import { placeOf, type WriteArgs } from "#src/commands/storeAccess.ts";
import type { Block, BlockLine, Step } from "./block.ts";
import { endedRow, lineAtSchema, stageRow, startedRow, type Stopped } from "./blockRows.ts";

/**
 * A block run (slice-013a, Designs 6 and 11; implementation, chosen 8 and 9): a `command-block`
 * run, each line a stage, `line-1` on, stopping at the first that fails, as `&&` would. Its rows go
 * in one write when it ends, with `cmd`'s own; each dalbo line's `commandRan` names the run.
 */

/** How dalbo runs a line's own words: `runCli`, given by the command line, which holds it. */
export type RunLine = (
  ctx: Context,
  words: readonly CliWord[],
  cwd: FilePath,
) => Promise<ReturnType<Refuse>>;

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

/** A git line run in `folder`: what it printed passed on, and its `commandRan`, by git's words. */
const gitLine = async (ctx: Context, words: readonly CliWord[], folder: FilePath, run: InRun) => {
  const startedAt = ctx.now();
  const { processes } = ctx;
  const runs = processes.runAsTyped ?? processes.run;
  const output = await runs(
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
    null,
  );
  return { code: output.code, rows: [row] };
};

/**
 * Whether a `cd` can go there, said when it can't: a file there isn't a folder (slice-012b, item 94);
 * asked when the block comes to it, since an earlier line may make it (`git worktree add`).
 */
const folderThere = async (ctx: Context, folder: FilePath): Promise<boolean> => {
  const isFolder = await ctx.files.isFolder(folder);
  if (isFolder) return true;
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
  if (step.kind === "git") {
    const ran = await gitLine(ctx, step.words, folder, run);
    return { ...ran, folder };
  }
  const { recording: _own, ...bare } = ctx;
  const code = await run.running.runLine({ ...bare, inRun: run.runId }, step.words, folder);
  return {
    code,
    folder,
    rows: none,
  };
};

/** The lines run in turn from `cwd`, each a stage, to the first that fails; how far they got. */
const linesRun = async (ctx: Context, cwd: FilePath, lines: readonly BlockLine[], run: InRun) => {
  const rows: FactOf<DalboFacts>[] = [];
  let folder = cwd;
  for (const [index, { line, step }] of lines.entries()) {
    const at = lineAtSchema.parse(index + 1);
    rows.push(stageRow(run.runId, at, "stage-started", ctx.now()));
    try {
      const ran = await stepRun(ctx, step, folder, run);
      folder = ran.folder;
      rows.push(
        ...ran.rows,
        stageRow(run.runId, at, ran.code === 0 ? "stage-passed" : "stage-failed", ctx.now()),
      );
      if (ran.code !== 0)
        return { rows, stopped: { at, line, code: exitCodeSchema.parse(ran.code) }, thrown: null };
    } catch (error) {
      rows.push(stageRow(run.runId, at, "stage-failed", ctx.now()));
      return { rows, stopped: { at, line, code: exitCodeSchema.parse(1) }, thrown: { error } };
    }
  }
  return { rows, stopped: null, thrown: null };
};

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
  const { me, repoId } = place.data;
  const startedAt = ctx.now();
  const conditions = await conditionsOf(ctx, running.usage);
  const started = await startedRow(ctx, {
    place: place.data,
    cwd,
    startedAt,
    targets: targetsOf(block),
    machineName: conditions.machineName,
  });
  const id = await factId(started, me);
  const runId = runIdSchema.parse(id);
  const run: InRun = { runId, repoId, conditions, running };
  const { rows, stopped, thrown } = await linesRun(ctx, cwd, block.lines, run);
  const ended = endedRow(runId, startedAt, stopped, thrown, ctx.now());
  const written = await writeSigned(ctx, { from: cwd, args }, [started, ...rows, ended]);
  if (thrown !== null) throw thrown.error;
  return written.success ? succeeded(stopped) : written;
};
