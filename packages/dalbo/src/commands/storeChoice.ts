import {
  commandLine,
  envVar,
  lineBreak,
  message,
  metavar,
  text,
  valueSet,
} from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context } from "../adapters/ports.ts";
import { type Agent, agentSchema } from "../facts/sliceSchema.ts";
import { INIT_STORES, type InitStore, initStoreSchema } from "../facts/layout/setUp.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { wordOf } from "../catalog/ids.ts";
import { optionNamed } from "../catalog/said.ts";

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

/**
 * Which store `facts import` builds, in a folder with no config to name one by its id: `DALBO_STORE`
 * as a type, `parity` (both stores) unless it's set (slice-002a2, Design 1; devalbo: "yes,
 * DALBO_STORE env var is fine"), any of `init`'s five (slice-012c, item 166). Every other command reads it as an id of the config's (`entryFor`;
 * slice-003a3, part 4). A value it can't read is refused, naming the three.
 */
export const builtKindOf = (ctx: Context): CommandResult<InitStore> => {
  const set = ctx.env.store;
  if (set === null) {
    return succeeded("parity");
  }
  const read = initStoreSchema.safeParse(set);
  return read.success
    ? succeeded(read.data)
    : failed(
        "VALUE_INVALID",
        message`${envVar("DALBO_STORE")}: ${set} can't be read as ${metavar("STORE")}${lineBreak()}give ${valueSet([...INIT_STORES], { fallback: "", locale: "en", type: "disjunction" })}, or leave it unset for parity`,
      );
};
