import { argument, command, merge, object, option, optional, or } from "@optique/core";
import { WHY } from "../recording/why.ts";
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
import { listSlices } from "../commands/slicesListed.ts";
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
import { commandNameSchema } from "../facts/kinds/brands.ts";
import { recorded } from "../recording/recorded.ts";
import { safe, withheld } from "../recording/marks.ts";
import { PASSED, refuse, settle, UNABLE, value, valued } from "./args.ts";
import { type Usage, usageSchema } from "./words.ts";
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
  dalbo init [--store json|sqlite|evolu|parity|trio] [--root <folder>] [--author <agent>]
  dalbo relay [--port 4398]
  dalbo usage [--command <name>] [--agent <agent>] [--since <when>] [--block <id>] <reads>
  dalbo cmd <id> <writes> -- <line>…
  dalbo help

  writes: [--author <agent>] [--relay <ws url>]   to every store the config names
  reads:  [--author <agent>] [--relay <ws url>]   from each, refused when they differ
  every command: [--because "<why>"] [--prompted-by <slik>] [--asked-by <agent>] [--keep-output]
  author: --author, or DALBO_AUTHOR for the shell (export DALBO_AUTHOR=<you>); one is needed
  states: planned backlog building landed-on-parent landed-on-main dropped
  purposes: implementation verification reconciliation`);

/** Values Optique stands in while it reads: any of each type does. */
const SLICE = sliceIdSchema.parse("slice-001");
const AGENT = agentSchema.parse("devalbo");

const sliceArg = safe(argument(value(sliceIdSchema, "SLICE", SLICE)));
export const author = safe(valued("--author", agentSchema, "AGENT", AGENT));
export const relay = withheld(valued("--relay", relayAddressSchema, "URL", DALBO_RELAY));
const state = safe(valued("--state", sliceStateSchema, "STATE", "planned"));
const owner = safe(valued("--owner", agentSchema, "AGENT", AGENT));
const note = safe(valued("--note", noteSchema, "TEXT", noteSchema.parse("-")));

/** `slice assign`'s words besides its agent. */
export const writeOf = (words: {
  readonly author?: Agent | undefined;
  readonly relay?: RelayAddress | undefined;
}): WriteArgs => ({
  author: words.author ?? null,
  relay: words.relay ?? null,
});

const addWords = object({
  name: safe(valued("--name", sliceNameSchema, "NAME", sliceNameSchema.parse("-"))),
  parent: safe(valued("--parent", sliceIdSchema, "SLICE", SLICE)),
  purpose: safe(valued("--purpose", purposeSchema, "PURPOSE", "verification")),
  plan: safe(valued("--plan", planPathSchema, "PATH", planPathSchema.parse("-"))),
  author,
  relay,
});

// The agent after the slice, or as `--owner` as `slice set` takes it: one of the two
// (slice-002a1's plan, Design 14), said as dalbo's own refusal when not (Design 19).
const assignWords = object({
  slice: sliceArg,
  note,
  author,
  relay,
  agent: safe(optional(argument(value(agentSchema, "AGENT", AGENT)))),
  owner,
});

const setWords = object({ slice: sliceArg, state, owner, note, author, relay });

// A plan's file or a title, one of the two, refused by Optique as any other argument mistake
// is, its words then the usage (slice-002a3a's plan, amended: devalbo, 2026-12-11, of START-25:
// "go with A, the parser's default").
const startWords = merge(
  object({
    slice: sliceArg,
    short: safe(valued("--short", shortNameSchema, "NAME", shortNameSchema.parse("x"))),
    onto: safe(valued("--onto", branchNameSchema, "BRANCH", branchNameSchema.parse("main"))),
    author,
    relay,
  }),
  // Optional since a purpose subslice's start takes none (slice-003a2a, Design 6); any
  // other's given neither is refused in the parser's words all the same (`runStart`).
  optional(
    or(
      object({
        planFrom: safe(
          option("--plan-from", value(filePathSchema, "FILE", filePathSchema.parse("-"))),
        ),
      }),
      object({
        title: safe(option("--title", value(planTitleSchema, "TITLE", planTitleSchema.parse("-")))),
      }),
    ),
  ),
);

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
type StartWords = InferValue<typeof startWords>;

/**
 * `slice start`: a purpose subslice's, which takes no plan (slice-003a2a, Design 6); any other's
 * from a plan's file or a title, given neither refused as the parser refused it before, its words
 * then the usage (devalbo, 2026-12-11, of START-25: "go with A, the parser's default").
 */
const runStart = async (ctx: Context, asked: StartWords, cwd: FilePath): Promise<number> => {
  const write = writeOf(asked);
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

/** `dalbo slice add`: a slice, or a purpose subslice of one (slice-003a2a, Design 6). */
export const SLICE_ADD = recorded(
  commandNameSchema.parse("slice add"),
  merge(addWords, WHY),
  async (ctx, asked, cwd) => {
    const given = {
      parent: asked.parent ?? null,
      purpose: asked.purpose ?? null,
      name: asked.name ?? null,
      plan: asked.plan ?? null,
    };
    return settle(ctx, await defineSlice(ctx, cwd, writeOf(asked), given), (added) => {
      ctx.print(renderSigned(shownWords(`${idOf(ctx, added.slice)} added`), added));
      return PASSED;
    });
  },
);

/** `dalbo slice assign`: a slice's owner. */
export const SLICE_ASSIGN = recorded(
  commandNameSchema.parse("slice assign"),
  merge(assignWords, WHY),
  async (ctx, asked, cwd) => {
    const { slice } = asked;
    const agent = agentOf(asked.agent ?? null, asked.owner ?? null);
    return agent.success
      ? wrote(
          ctx,
          shownWords(`${idOf(ctx, slice)} assigned`),
          await assignSlice(ctx, cwd, writeOf(asked), {
            slice,
            agent: agent.data,
            note: asked.note ?? null,
          }),
        )
      : refuse(ctx, agent.error);
  },
);

/** `dalbo slice set`: a slice's state or owner, and a note on them. */
export const SLICE_SET = recorded(
  commandNameSchema.parse("slice set"),
  merge(setWords, WHY),
  async (ctx, asked, cwd) => {
    const { slice } = asked;
    const given = {
      slice,
      state: asked.state ?? null,
      owner: asked.owner ?? null,
      note: asked.note ?? null,
    };
    return settle(ctx, await updateSlice(ctx, cwd, writeOf(asked), given), (done) =>
      printSet(ctx, slice, done),
    );
  },
);

/** `dalbo slice start`: a slice's branch and plan, or a purpose subslice's branch. */
export const SLICE_START = recorded(
  commandNameSchema.parse("slice start"),
  merge(startWords, WHY),
  runStart,
);

const slicesWords = object({
  state,
  owner,
  author,
  relay,
});

/** `dalbo slices`: every slice, filtered. */
export const SLICES = recorded(
  commandNameSchema.parse("slices"),
  merge(slicesWords, WHY),
  async (ctx, asked, cwd) => {
    const read = writeOf(asked);
    const filter = { state: asked.state ?? null, owner: asked.owner ?? null };
    const listed = await listSlices(ctx, cwd, read, filter);
    if (!listed.success) {
      return refuse(ctx, listed.error);
    }
    ctx.print(renderSlices(listed.data, ctx.paint, ctx.say, asMeOf(read.author)));
    await printStartsAgain(ctx, cwd, listed.data);
    return PASSED;
  },
);

/** `dalbo relay`'s port: one a relay can listen on. */
const PORT_RANGE = "a port is a whole number from 1 to 65535";
const portSchema = z.coerce.number().int(PORT_RANGE).min(1, PORT_RANGE).max(65_535, PORT_RANGE);

const relayWords = object({ port: safe(valued("--port", portSchema, "PORT", RELAY_PORT)) });

/** `dalbo relay`: a relay the stores sync through, until stopped. */
export const RELAY = recorded(
  commandNameSchema.parse("relay"),
  merge(relayWords, WHY),
  async (ctx, asked, cwd) =>
    settle(
      ctx,
      await serveRelay(ctx, cwd, asked.port ?? RELAY_PORT, (address) => {
        ctx.print(shownWords(`dalbo: relay at ${address}, until stopped`));
      }),
      () => PASSED,
    ),
);

/** The `slice` commands, read as one: Optique picks the one named, its words as they were. */
export const SLICE_GROUP = or(
  command("add", SLICE_ADD.parser),
  command("assign", SLICE_ASSIGN.parser),
  command("set", SLICE_SET.parser),
  command("start", SLICE_START.parser),
);
