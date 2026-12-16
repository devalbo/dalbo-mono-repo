import { merge, multiple, object, withDefault } from "@optique/core";
import { shownWords } from "dalbo-brands";
import { blockNameSchema, blockOf } from "../commands/cmd/block.ts";
import { readBlock, renderBlock } from "../commands/cmd/blockView.ts";
import { type RunLine, runBlock } from "../commands/cmd/runBlock.ts";
import { commandNameSchema } from "../facts/kinds/brands.ts";
import { agentSchema } from "../facts/sliceSchema.ts";
import { safe } from "../recording/marks.ts";
import { type Declared, recorded } from "../recording/recorded.ts";
import { commandLineSchema } from "../recording/typed.ts";
import { readUsage, renderUsage, sinceSchema } from "../recording/usage.ts";
import { WHY } from "../recording/why.ts";
import { argument, option, PASSED, refuse, settle, value } from "./args.ts";
import { author, relay, writeOf } from "./sliceCli.ts";
import { USAGE } from "./words.ts";

/**
 * The commands about what's been run (slice-013a, Designs 5, 6 and 21): `dalbo usage`, a line a
 * command, or a block's lines with `--block`; and `dalbo cmd`, a block run a line at a time.
 */

const BLOCK = blockNameSchema.parse("checkpoint-1");

const usageWords = merge(
  object({
    command: withDefault(
      safe(
        option("--command", value(commandNameSchema, "NAME", commandNameSchema.parse("slices"))),
      ),
      null,
    ),
    agent: withDefault(
      safe(option("--agent", value(agentSchema, "AGENT", agentSchema.parse("devalbo")))),
      null,
    ),
    since: withDefault(
      safe(option("--since", value(sinceSchema, "WHEN", sinceSchema.parse("2026-12-14")))),
      null,
    ),
    block: withDefault(safe(option("--block", value(blockNameSchema, "BLOCK", BLOCK))), null),
    author,
    relay,
  }),
  WHY,
);

/** `dalbo usage`: the table, or that nothing's been run; with `--block`, the block's lines. */
export const USAGE_COMMAND = recorded(
  commandNameSchema.parse("usage"),
  usageWords,
  async (ctx, asked, cwd) => {
    if (asked.block !== null) {
      return settle(ctx, await readBlock(ctx, cwd, writeOf(asked), asked.block), (ran) => {
        ctx.print(renderBlock(ran));
        return PASSED;
      });
    }
    return settle(ctx, await readUsage(ctx, cwd, writeOf(asked), asked), (lines) => {
      ctx.print(renderUsage(lines));
      return PASSED;
    });
  },
);

const cmdWords = merge(
  object({
    block: safe(argument(value(blockNameSchema, "BLOCK", BLOCK))),
    lines: safe(
      multiple(
        argument(value(commandLineSchema, "LINE", commandLineSchema.parse("pnpm dalbo slices"))),
        { min: 1 },
      ),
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
  recorded(commandNameSchema.parse("cmd"), cmdWords, async (ctx, asked, cwd) => {
    const block = blockOf(asked.block, asked.lines);
    if (!block.success) return refuse(ctx, block.error);
    const ran = await runBlock(ctx, cwd, block.data, writeOf(asked), { usage: USAGE, runLine });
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
