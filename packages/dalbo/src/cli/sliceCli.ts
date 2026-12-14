import { argument, command, constant, merge, object, option, optional, or } from "@optique/core";
import { lineBreak, message, optionName, value as valueOf } from "@optique/core/message";
import type { InferValue } from "@optique/core/parser";
import { shownWords } from "dalbo-brands";
import { z } from "zod";
import { type Context, type FilePath, filePathSchema } from "../adapters/ports.ts";
import { planTitleSchema, shortNameSchema } from "../commands/planFile.ts";
import { type CommandResult, failed, succeeded } from "../commands/result.ts";
import { assignSlice, defineSlice } from "../commands/sliceAdd.ts";
import { purposeSubsliceOf } from "../commands/sliceIds.ts";
import { startPurpose } from "../commands/slicePurpose.ts";
import { updateSlice } from "../commands/sliceSet.ts";
import { type Started, startSlice } from "../commands/sliceStart.ts";
import { printStartsAgain } from "../commands/sliceStartAgain.ts";
import { listSlices } from "../commands/sliceView.ts";
import { RELAY_PORT, serveRelay, type WriteArgs } from "../commands/storeAccess.ts";
import { asMeOf } from "../commands/storeChoice.ts";
import { DALBO_RELAY, type RelayAddress, relayAddressSchema } from "../facts/relayAddress.ts";
import {
  type Agent,
  agentSchema,
  branchNameSchema,
  noteSchema,
  planPathSchema,
  purposeSchema,
  sliceIdSchema,
  sliceNameSchema,
  sliceStateSchema,
} from "../facts/sliceSchema.ts";
import {
  type Handler,
  PASSED,
  refuse,
  settle,
  taking,
  UNABLE,
  type Usage,
  usageSchema,
  value,
  valued,
} from "./args.ts";
import { renderSigned, renderSlices } from "./renderSlices.ts";
import { idOf, printSet, printStarted, wrote } from "./slicePrint.ts";

/** The usage of the slice commands and the relay (Design §4). */
export const USAGE: Usage = usageSchema.parse(`usage:
  dalbo slice add --name "<name>" [--parent <slice>] <writes>
  dalbo slice add --purpose <purpose> --parent <slice> [--name "<name>"] <writes>
  dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] <writes>
  dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] <writes>
  dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] <writes>
  dalbo slice start <slice>.<purpose> [--onto <branch>] <writes>
  dalbo slices [--state <state>] [--owner <agent>] <reads>
  dalbo facts copy <writes>
  dalbo facts migrate [--author <agent>]
  DALBO_STORE=<store> dalbo facts migrate --reviewed <hash> [--author <agent>]
  dalbo facts export <zip> <reads>
  DALBO_STORE=<store> dalbo facts import <zip> <writes>
  dalbo init [--store sqlite|evolu|parity] [--author <agent>]
  dalbo relay [--port 4398]
  dalbo help

  writes: [--author <agent>] [--relay <ws url>]   to sqlite and evolu both
  reads:  [--author <agent>] [--relay <ws url>]   from both, refused when they differ
  author: --author, or DALBO_AUTHOR for the shell (export DALBO_AUTHOR=<you>); one is needed
  states: planned backlog building landed-on-parent landed-on-main dropped
  purposes: implementation verification reconciliation`);

/** Values Optique stands in while it reads: any of each type does. */
const SLICE = sliceIdSchema.parse("slice-001");
const AGENT = agentSchema.parse("devalbo");

const sliceArg = argument(value(sliceIdSchema, "SLICE", SLICE));
export const author = valued("--author", agentSchema, "AGENT", AGENT);
export const relay = valued("--relay", relayAddressSchema, "URL", DALBO_RELAY);
const state = valued("--state", sliceStateSchema, "STATE", "planned");
const owner = valued("--owner", agentSchema, "AGENT", AGENT);
const note = valued("--note", noteSchema, "TEXT", noteSchema.parse("-"));

/** `slice assign`'s words besides its agent. */
const assignWords = { asked: constant("assign"), slice: sliceArg, note, author, relay } as const;

/** A write's options, as the commands take them: none given is null. */
export const writeOf = (words: {
  readonly author?: Agent | undefined;
  readonly relay?: RelayAddress | undefined;
}): WriteArgs => ({
  author: words.author ?? null,
  relay: words.relay ?? null,
});

const sliceWords = or(
  command(
    "add",
    object({
      asked: constant("add"),
      name: valued("--name", sliceNameSchema, "NAME", sliceNameSchema.parse("-")),
      parent: valued("--parent", sliceIdSchema, "SLICE", SLICE),
      purpose: valued("--purpose", purposeSchema, "PURPOSE", "verification"),
      plan: valued("--plan", planPathSchema, "PATH", planPathSchema.parse("-")),
      author,
      relay,
    }),
  ),
  command(
    "assign",
    // The agent after the slice, or as `--owner` as `slice set` takes it: one of the two
    // (slice-002a1's plan, Design 14), said as dalbo's own refusal when not (Design 19).
    object({
      ...assignWords,
      agent: optional(argument(value(agentSchema, "AGENT", AGENT))),
      owner,
    }),
  ),
  command(
    "set",
    object({ asked: constant("set"), slice: sliceArg, state, owner, note, author, relay }),
  ),
  command(
    "start",
    // A plan's file or a title, one of the two, refused by Optique as any other argument mistake
    // is, its words then the usage (slice-002a3a's plan, amended: devalbo, 2026-12-11, of START-25:
    // "go with A, the parser's default").
    merge(
      object({
        asked: constant("start"),
        slice: sliceArg,
        short: valued("--short", shortNameSchema, "NAME", shortNameSchema.parse("x")),
        onto: valued("--onto", branchNameSchema, "BRANCH", branchNameSchema.parse("main")),
        author,
        relay,
      }),
      // Optional since a purpose subslice's start takes none (slice-003a2a, Design 6); any
      // other's given neither is refused in the parser's words all the same (`runStart`).
      optional(
        or(
          object({
            planFrom: option(
              "--plan-from",
              value(filePathSchema, "FILE", filePathSchema.parse("-")),
            ),
          }),
          object({
            title: option("--title", value(planTitleSchema, "TITLE", planTitleSchema.parse("-"))),
          }),
        ),
      ),
    ),
  ),
);

/**
 * `slice assign`'s agent: after the slice, or as `--owner`; once (Design 14), and refused in
 * dalbo's own words when it's given twice or not at all (Design 19; cl-albo1, at validation step
 * 16: Optique's refusal named every word given).
 */
const agentOf = (bare: Agent | null, byOwner: Agent | null): CommandResult<Agent> => {
  if (bare !== null && byOwner !== null) {
    return failed(
      "AGENT_INVALID",
      message`the agent is given twice, as ${valueOf(bare)} and as ${optionName("--owner")} ${valueOf(byOwner)}${lineBreak()}give it once`,
    );
  }
  const agent = bare ?? byOwner;
  return agent === null
    ? failed(
        "AGENT_INVALID",
        message`no agent to assign${lineBreak()}give it after the slice, or as ${optionName("--owner")}`,
      )
    : succeeded(agent);
};

/** What the parser read of `slice start`. */
type StartWords = Extract<InferValue<typeof sliceWords>, { readonly asked: "start" }>;

/**
 * `slice start`: a purpose subslice's, which takes no plan (slice-003a2a, Design 6); any other's
 * from a plan's file or a title, given neither refused as the parser refused it before, its words
 * then the usage (devalbo, 2026-12-11, of START-25: "go with A, the parser's default").
 */
const runStart = async (
  ctx: Context,
  cwd: FilePath,
  write: WriteArgs,
  asked: StartWords,
): Promise<number> => {
  const { slice, short = null, onto = null } = asked;
  const planFrom = "planFrom" in asked ? asked.planFrom : null;
  const title = "title" in asked ? asked.title : null;
  const purpose = purposeSubsliceOf(slice);
  const show = (started: Started): number => {
    printStarted(ctx, slice, started, purpose);
    return PASSED;
  };
  if (purpose !== null) {
    const given = { slice, purpose, onto, planFrom, title, short };
    return settle(ctx, await startPurpose(ctx, cwd, write, given), show);
  }
  const plan =
    planFrom === null ? (title === null ? null : { planFrom, title }) : { planFrom, title: null };
  if (plan === null) {
    // What the parser said of a start given neither, before it took that.
    ctx.print(shownWords("dalbo: No matching option found."));
    ctx.print(shownWords(USAGE));
    return UNABLE;
  }
  return settle(ctx, await startSlice(ctx, cwd, write, { slice, ...plan, short, onto }), show);
};

const runSlice = taking(sliceWords, USAGE, async (ctx, asked, cwd) => {
  const write = writeOf(asked);
  if (asked.asked === "add") {
    const given = {
      parent: asked.parent ?? null,
      purpose: asked.purpose ?? null,
      name: asked.name ?? null,
      plan: asked.plan ?? null,
    };
    return settle(ctx, await defineSlice(ctx, cwd, write, given), (added) => {
      ctx.print(renderSigned(shownWords(`${idOf(ctx, added.slice)} added`), added));
      return PASSED;
    });
  }
  if (asked.asked === "start") {
    return runStart(ctx, cwd, write, asked);
  }
  const { slice } = asked;
  if (asked.asked === "assign") {
    const agent = agentOf(asked.agent ?? null, asked.owner ?? null);
    return agent.success
      ? wrote(
          ctx,
          shownWords(`${idOf(ctx, slice)} assigned`),
          await assignSlice(ctx, cwd, write, {
            slice,
            agent: agent.data,
            note: asked.note ?? null,
          }),
        )
      : refuse(ctx, agent.error);
  }
  const given = {
    slice,
    state: asked.state ?? null,
    owner: asked.owner ?? null,
    note: asked.note ?? null,
  };
  return settle(ctx, await updateSlice(ctx, cwd, write, given), (done) =>
    printSet(ctx, slice, done),
  );
});

const slicesWords = object({
  state,
  owner,
  author,
  relay,
});

const runSlices = taking(slicesWords, USAGE, async (ctx, asked, cwd) => {
  const read = writeOf(asked);
  const filter = { state: asked.state ?? null, owner: asked.owner ?? null };
  const listed = await listSlices(ctx, cwd, read, filter);
  if (!listed.success) {
    return refuse(ctx, listed.error);
  }
  ctx.print(renderSlices(listed.data, ctx.paint, ctx.say, asMeOf(read.author)));
  await printStartsAgain(ctx, cwd, listed.data);
  return PASSED;
});

/** `dalbo relay`'s port: one a relay can listen on. */
const PORT_RANGE = "a port is a whole number from 1 to 65535";
const portSchema = z.coerce.number().int(PORT_RANGE).min(1, PORT_RANGE).max(65_535, PORT_RANGE);

const relayWords = object({ port: valued("--port", portSchema, "PORT", RELAY_PORT) });

/** The slice commands and the relay, by name. */
export const SLICE_HANDLERS: Readonly<Record<"slice" | "slices" | "relay", Handler>> = {
  slice: runSlice,
  slices: runSlices,
  relay: taking(relayWords, USAGE, async (ctx, asked, cwd) =>
    settle(
      ctx,
      await serveRelay(ctx, cwd, asked.port ?? RELAY_PORT, (address) => {
        ctx.print(shownWords(`dalbo: relay at ${address}, until stopped`));
      }),
      () => PASSED,
    ),
  ),
};
