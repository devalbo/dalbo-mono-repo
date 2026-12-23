import { message, text } from "@optique/core/message";
import { shownWords, type ShownWords } from "dalbo-brands";
import type { Context } from "../../adapters/ports.ts";
import type { FilePath } from "../../facts/basics/paths.ts";
import { runIdSchema } from "../../facts/kinds/brands.ts";
import type { DalboFacts, StoredOf } from "../../facts/schema.ts";
import type { CliWord } from "../../cli/words.ts";
import { commandLineSchema, splitWords } from "../../recording/typed.ts";
import { type CommandResult, failed, succeeded } from "../result.ts";
import { type ReadArgs, withStore } from "../storeAccess.ts";
import { type BlockName, blockNameSchema } from "./block.ts";

/**
 * `dalbo usage --block <id>` (slice-013a, Design 5): how far a block got, its last run, a line
 * each: passed, failed, or not run, and how long each took.
 */

type Started = StoredOf<DalboFacts, "runStarted">;
type Stage = StoredOf<DalboFacts, "runStageReached">;

/** A block's line, as its run kept it, and how it went. */
export interface BlockLineRan {
  readonly line: CliWord;
  readonly state: "passed" | "failed" | "not run";
  readonly ms: number | null;
}

/** A block's last run: its lines, and where it stopped, if it did. */
export interface BlockRan {
  readonly name: BlockName;
  readonly lines: readonly BlockLineRan[];
}

/** The block's id and its lines, read back from its run's `targetsTyped`. */
const keptOf = (
  started: Started,
): { readonly name: BlockName | null; readonly lines: readonly CliWord[] } => {
  const words = splitWords(commandLineSchema.parse(started.targetsTyped ?? "")) ?? [];
  const [name = "", , ...lines] = words;
  const read = blockNameSchema.safeParse(name);
  return { name: read.success ? read.data : null, lines };
};

/** A line's state and time, from its stages. */
const lineRan = (line: CliWord, at: number, stages: readonly Stage[]): BlockLineRan => {
  const stage = `line-${String(at + 1)}`;
  const of = stages.filter(({ stageName }) => stageName === stage);
  const end = of.find(({ stageProgress }) => stageProgress !== "stage-started");
  if (end === undefined) return { line, state: "not run", ms: null };
  const times = of.map(({ atTime }) => Date.parse(atTime));
  const ms = Math.max(...times) - Math.min(...times);
  return { line, state: end.stageProgress === "stage-passed" ? "passed" : "failed", ms };
};

/** The block's last run in the repo's store, a line each; refused when it hasn't run. */
export const readBlock = (
  ctx: Context,
  from: FilePath,
  args: ReadArgs,
  name: BlockName,
): Promise<CommandResult<BlockRan>> =>
  withStore(ctx, from, args, async (store, { repoId }) => {
    const runs = (await store.list("runStarted")).filter(
      (run) =>
        run.repoId === repoId && run.runKind === "command-block" && keptOf(run).name === name,
    );
    const last = runs.toSorted((a, b) => b.atTime.localeCompare(a.atTime))[0];
    if (last === undefined) {
      return failed("BLOCK_NOT_FOUND", message`no block ${text(name)} has run in this repo`);
    }
    const lastId = runIdSchema.parse(last.id);
    const stages = (await store.list("runStageReached")).filter(({ runId }) => runId === lastId);
    return succeeded({
      name,
      lines: keptOf(last).lines.map((line, at) => lineRan(line, at, stages)),
    });
  });

/** The block's lines, each numbered, its state and time, then the line as it was given. */
export const renderBlock = ({ lines }: BlockRan): ShownWords => {
  const width = Math.max(...lines.map(({ state }) => state.length));
  return shownWords(
    lines
      .map(({ line, state, ms }, at) =>
        [
          `line ${String(at + 1)}`,
          state.padEnd(width),
          (ms === null ? "" : `${String(ms)} ms`).padStart(8),
          line,
        ].join("  "),
      )
      .join("\n"),
  );
};
