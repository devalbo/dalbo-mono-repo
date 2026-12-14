import { merge, object, option, withDefault } from "@optique/core";
import { commandNameSchema } from "../facts/kinds/brands.ts";
import { agentSchema } from "../facts/sliceSchema.ts";
import { safe } from "../recording/marks.ts";
import { recorded } from "../recording/recorded.ts";
import { readUsage, renderUsage, sinceSchema } from "../recording/usage.ts";
import { WHY } from "../recording/why.ts";
import { PASSED, settle, value } from "./args.ts";
import { author, relay, writeOf } from "./sliceCli.ts";

/**
 * `dalbo usage [--command <name>] [--agent <agent>] [--since <when>]` (slice-013a, Designs 5 and
 * 21): what's been run with dalbo, a line a command. `--block`, a block's lines, comes with
 * `dalbo cmd`, whose blocks it reads.
 */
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
    author,
    relay,
  }),
  WHY,
);

/** `dalbo usage`: the table, or that nothing's been run. */
export const USAGE_COMMAND = recorded(
  commandNameSchema.parse("usage"),
  usageWords,
  async (ctx, asked, cwd) =>
    settle(ctx, await readUsage(ctx, cwd, writeOf(asked), asked), (lines) => {
      ctx.print(renderUsage(lines));
      return PASSED;
    }),
);
