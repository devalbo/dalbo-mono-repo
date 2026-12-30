import { constant, merge, multiple, object, or, withDefault } from "@optique/core";
import { shownWords } from "dalbo-brands";
import { blockNameSchema, blockOf } from "#src/commands/cmd/block.ts";
import { readBlock, renderBlock } from "#src/commands/cmd/blockView.ts";
import { type RunLine, runBlock } from "#src/commands/cmd/runBlock.ts";
import { commandNameSchema, agentSchema } from "dalbo-facts";
import { argumentOf, flagOf, nameOf, optionOf } from "#src/catalog/parsers.ts";
import { readLocksUsage, renderLocks } from "#src/recording/usage/locksUsage.ts";
import { readTrouble, renderTrouble } from "#src/recording/usage/troubleUsage.ts";
import { type Declared, recorded } from "#src/recording/recorded.ts";
import { commandLineSchema } from "#src/recording/typed.ts";
import { readUsage, renderUsage, sinceSchema } from "#src/recording/usage/usage.ts";
import { WHY } from "#src/recording/why.ts";
import { PASSED, refuse, settle } from "./args.ts";
import { author, relay, writeOf } from "./sliceCli.ts";
import { suggested } from "#src/catalog/said.ts";

/**
 * The commands about what's been run (slice-013a, Designs 5, 6 and 21): `dalbo usage`, a line a
 * command, or a block's lines with `--block`; and `dalbo cmd`, a block run a line at a time.
 */

const BLOCK = blockNameSchema.parse("checkpoint-1");

const ofBlock = object({
  block: optionOf("block", blockNameSchema, "BLOCK", BLOCK),
  locks: constant(false),
  trouble: constant(false),
  json: constant(false),
});
const ofLocks = object({
  block: constant(null),
  locks: flagOf("locks"),
  trouble: constant(false),
  json: constant(false),
});
const asJson = withDefault(flagOf("json"), false);
const ofTrouble = object({
  block: constant(null),
  locks: constant(false),
  trouble: flagOf("trouble"),
  json: asJson,
});

/** A block's lines, the locks' (slice-033a), or the troubles reported (slice-033d), in place of the counts: one or none, never two. */
const inPlace = withDefault(or(ofBlock, ofLocks, ofTrouble), {
  block: null,
  locks: false,
  trouble: false,
  json: false,
});

const usageWords = merge(
  object({
    command: withDefault(optionOf("command", commandNameSchema, "NAME", nameOf("slices")), null),
    agent: withDefault(optionOf("agent", agentSchema, "AGENT", agentSchema.parse("devalbo")), null),
    since: withDefault(
      optionOf("since", sinceSchema, "WHEN", sinceSchema.parse("2026-12-14")),
      null,
    ),
  }),
  inPlace,
  object({ author, relay }),
  WHY,
);

/** `dalbo usage`: the table, or that nothing's been run; with `--block`, the block's lines, with `--locks`, the locks', with `--trouble`, the troubles reported. */
export const USAGE_COMMAND = recorded(nameOf("usage"), usageWords, async (ctx, asked, cwd) => {
  if (asked.block !== null) {
    const block = await readBlock(ctx, cwd, writeOf(asked), asked.block);
    return settle(ctx, block, (ran) => {
      ctx.print(renderBlock(ran));
      return PASSED;
    });
  }
  if (asked.locks) {
    const locksUsage = await readLocksUsage(ctx, cwd, writeOf(asked), asked);
    return settle(ctx, locksUsage, (lines) => {
      ctx.print(renderLocks(lines));
      return PASSED;
    });
  }
  if (asked.trouble) {
    const read = await readTrouble(ctx, cwd, asked);
    return settle(ctx, read, (added) => {
      const said = renderTrouble(added, asked);
      ctx.print(said);
      return PASSED;
    });
  }
  const usage = await readUsage(ctx, cwd, writeOf(asked), asked);
  return settle(ctx, usage, (lines) => {
    ctx.print(renderUsage(lines));
    return PASSED;
  });
});

const cmdWords = merge(
  object({
    block: argumentOf("cmd", "block", blockNameSchema, BLOCK),
    lines: multiple(
      argumentOf(
        "cmd",
        "line",
        commandLineSchema,
        commandLineSchema.parse(suggested("slices", [], "")),
      ),
      { min: 1 },
    ),
    author,
    relay,
  }),
  WHY,
);

/**
 * `dalbo cmd <id> -- <line>…`: the block checked whole, then run, a line at a time, each dalbo line
 * through `runLine`, which is `runCli`, given by the command line that holds both.
 */
export const cmdOf = (runLine: RunLine): Declared =>
  recorded(nameOf("cmd"), cmdWords, async (ctx, asked, cwd, usage) => {
    const block = blockOf(asked.block, asked.lines);
    if (!block.success) return refuse(ctx, block.error);
    const ran = await runBlock(ctx, cwd, block.data, writeOf(asked), { usage, runLine });
    return settle(ctx, ran, (stopped) => {
      if (stopped === null) return PASSED;
      ctx.printError(
        shownWords(
          `dalbo: ${asked.block} stopped at line ${String(stopped.at)}, which exited ${String(stopped.code)}: ${stopped.line}`,
        ),
      );
      return stopped.code;
    });
  });
