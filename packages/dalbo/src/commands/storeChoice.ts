import { commandLine, envVar, lineBreak, message, metavar, text } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import { type Agent, agentSchema } from "dalbo-facts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { wordOf } from "#src/catalog/ids.ts";
import { optionNamed } from "#src/catalog/said.ts";

/**
 * Who a command runs as: `--author`, or else `DALBO_AUTHOR`, set once per shell (slice-002a2,
 * Design 2; devalbo: "i don't want to always have to set --author flag"). With neither, every
 * command that touches the stores is refused (devalbo: "if no author is set, let's refuse for now
 * and see if there's friction").
 */
export const authorOf = (ctx: Context, given: Agent | null): CommandResult<Agent> => {
  if (given !== null) {
    return succeeded(given);
  }
  const set = ctx.env.author;
  if (set === null) {
    return failed(
      "AUTHOR_REQUIRED",
      message`no author: neither ${optionNamed("author")} nor ${envVar("DALBO_AUTHOR")} names one${lineBreak()}set DALBO_AUTHOR for this shell: ${commandLine("export DALBO_AUTHOR=<you>")}`,
    );
  }
  const read = agentSchema.safeParse(set);
  return read.success
    ? succeeded(read.data)
    : failed(
        "VALUE_INVALID",
        message`${envVar("DALBO_AUTHOR")}: ${set} can't be read as ${metavar("AGENT")}${lineBreak()}${text(read.error.issues.map((issue) => issue.message).join("; "))}`,
      );
};

/**
 * What a command dalbo suggests takes to run as the same author: `--author` when it was given, and
 * nothing when `DALBO_AUTHOR` named it, as it will again (Design 2).
 */
export const asMeOf = (given: Agent | null): ShownWords =>
  shownWords(given === null ? "" : ` ${wordOf("author")} ${given}`);
