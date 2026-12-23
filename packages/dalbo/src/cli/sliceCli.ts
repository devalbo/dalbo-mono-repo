import { map, merge, object, optional, or } from "@optique/core";
import { WHY } from "../recording/why.ts";
import { lineBreak, message, value as valueOf } from "@optique/core/message";
import type { InferValue } from "@optique/core/parser";
import { shownWords } from "dalbo-brands";
import { type Context } from "../adapters/ports.ts";
import { type FilePath, filePathSchema } from "../facts/basics/paths.ts";
import { planTitleSchema, shortNameSchema } from "../commands/planFile.ts";
import { type CommandResult, failed, succeeded } from "../commands/result.ts";
import { assignSlice, defineSlice } from "../commands/sliceAdd.ts";
import { purposeSubsliceOf } from "../facts/basics/sliceIds.ts";
import { startPurpose } from "../commands/slicePurpose.ts";
import { updateSlice } from "../commands/sliceSet.ts";
import { type Started, startSlice } from "../commands/sliceStart.ts";
import { printStartsAgain } from "../commands/sliceStartAgain.ts";
import { listSlices } from "../commands/slicesListed.ts";
import type { WriteArgs } from "../commands/storeAccess.ts";
import { asMeOf } from "../commands/storeChoice.ts";
import type { RelayAddress } from "../facts/relayAddress.ts";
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
import { recorded } from "../recording/recorded.ts";
import { author, relay } from "../catalog/common.ts";
import { argumentOf, commandOf, flagOf, nameOf, optionOf, valuedOf } from "../catalog/parsers.ts";
import { whoWords } from "../sliks/agentAsked.ts";
import { showChanged } from "../sliks/reads/changedCli.ts";
import { POLL_LOOKS } from "../poll/pollWords.ts";
import { anyOf, lookedForBy } from "../sliks/reads/looks.ts";
import { PASSED, refuse, sayUnread, settle, UNABLE } from "./args.ts";
import type { Usage } from "./words.ts";
import { renderSigned, renderSlices } from "./renderSlices.ts";
import { idOf, printSet, printStarted, wrote } from "./slicePrint.ts";
import { optionNamed } from "../catalog/said.ts";

/** Values Optique stands in while it reads: any of each type does. */
const SLICE = sliceIdSchema.parse("slice-001");
const AGENT = agentSchema.parse("devalbo");

/** The slice command `command` acts on: its own entry's words, as `slice start`'s say a purpose subslice. */
const sliceOf = (command: "slice assign" | "slice set" | "slice start") =>
  argumentOf(command, "slice", sliceIdSchema, SLICE);
export { author, relay } from "../catalog/common.ts";
const state = valuedOf("state", sliceStateSchema, "STATE", "planned");
const owner = valuedOf("owner", agentSchema, "AGENT", AGENT);
const note = valuedOf("note", noteSchema, "TEXT", noteSchema.parse("-"));

/** `slice assign`'s words besides its agent. */
export const writeOf = (words: {
  readonly author?: Agent | undefined;
  readonly relay?: RelayAddress | undefined;
}): WriteArgs => ({
  author: words.author ?? null,
  relay: words.relay ?? null,
});

const addWords = object({
  name: valuedOf("name", sliceNameSchema, "NAME", sliceNameSchema.parse("-")),
  parent: valuedOf("parent", sliceIdSchema, "SLICE", SLICE),
  purpose: valuedOf("purpose", purposeSchema, "PURPOSE", "verification"),
  plan: valuedOf("plan", planPathSchema, "PATH", planPathSchema.parse("-")),
  owner,
  author,
  relay,
});

// The agent after the slice, or as `--owner` as `slice set` takes it: one of the two
// (slice-002a1's plan, Design 14), said as dalbo's own refusal when not (Design 19).
const assignWords = object({
  slice: sliceOf("slice assign"),
  note,
  author,
  relay,
  agent: optional(argumentOf("slice assign", "agent", agentSchema, AGENT)),
  owner,
});

const setWords = object({ slice: sliceOf("slice set"), state, owner, note, author, relay });

/** `slice start`'s plan: a file or a title, one of the two. */
export const PLAN_WORDS = or(
  object({
    planFrom: optionOf("plan-from", filePathSchema, "FILE", filePathSchema.parse("-")),
  }),
  object({
    title: optionOf("title", planTitleSchema, "TITLE", planTitleSchema.parse("-")),
  }),
);

/**
 * What Optique says of a plan given neither, which `runStart` prints: a test holds it to what
 * `PLAN_WORDS` says, so an upgrade that changes it is seen (slice-012b, Design 4).
 */
export const NEITHER_WORDS = shownWords("dalbo: No matching option found.");

// A plan's file or a title, one of the two, refused by Optique as any other argument mistake
// is, its words then the usage (slice-002a3a's plan, amended: devalbo, 2026-12-11, of START-25:
// "go with A, the parser's default").
const startWords = merge(
  object({
    slice: sliceOf("slice start"),
    short: valuedOf("short", shortNameSchema, "NAME", shortNameSchema.parse("x")),
    onto: valuedOf("onto", branchNameSchema, "BRANCH", branchNameSchema.parse("main")),
    author,
    relay,
  }),
  // Optional since a purpose subslice's start takes none (slice-003a2a, Design 6); any
  // other's given neither is refused in the parser's words all the same (`runStart`).
  optional(PLAN_WORDS),
);

const agentOf = (bare: Agent | null, byOwner: Agent | null): CommandResult<Agent> => {
  if (bare !== null && byOwner !== null) {
    return failed(
      "AGENT_INVALID",
      message`the agent is given twice, as ${valueOf(bare)} and as ${optionNamed("owner")} ${valueOf(byOwner)}${lineBreak()}give it once`,
    );
  }
  const agent = bare ?? byOwner;
  return agent === null
    ? failed(
        "AGENT_INVALID",
        message`no agent to assign${lineBreak()}give it after the slice, or as ${optionNamed("owner")}`,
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
const runStart = async (
  ctx: Context,
  asked: StartWords,
  cwd: FilePath,
  usage: Usage,
): Promise<number> => {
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
    ctx.print(NEITHER_WORDS);
    ctx.print(shownWords(usage));
    return UNABLE;
  }
  return settle(ctx, await startSlice(ctx, cwd, write, { slice, ...plan, short, onto }), show);
};

/** `dalbo slice add`: a slice, or a purpose subslice of one (slice-003a2a, Design 6). */
export const SLICE_ADD = recorded(
  nameOf("slice add"),
  merge(addWords, WHY),
  async (ctx, asked, cwd) => {
    const given = {
      parent: asked.parent ?? null,
      purpose: asked.purpose ?? null,
      name: asked.name ?? null,
      plan: asked.plan ?? null,
      owner: asked.owner ?? null,
    };
    return settle(ctx, await defineSlice(ctx, cwd, writeOf(asked), given), (added) => {
      ctx.print(renderSigned(shownWords(`${idOf(ctx, added.slice)} added`), added));
      if (added.owned !== null) {
        ctx.print(renderSigned(shownWords(`${idOf(ctx, added.slice)} assigned`), added.owned));
      }
      return PASSED;
    });
  },
);

/** `dalbo slice assign`: a slice's owner. */
export const SLICE_ASSIGN = recorded(
  nameOf("slice assign"),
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
  nameOf("slice set"),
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
export const SLICE_START = recorded(nameOf("slice start"), merge(startWords, WHY), runStart);

const listWords = object({ state, owner, author, relay });

/** `--changed` and its agent (answer 26): an agent without `--changed` is Optique's usage error. */
const changedPart = optional(object({ changed: flagOf("changed"), who: whoWords("slices") }));

/** `slices`' words: the list's, and `--changed`'s, never both (answer 26). */
const slicesWords = merge(listWords, object({ asking: changedPart }));

/** `slices --changed`'s looks (Design 6, answer 29): its own runs, and `poll`'s. */
export const CHANGED_LOOKS = anyOf(
  POLL_LOOKS,
  lookedForBy(
    "slices",
    map(merge(slicesWords, WHY), (asked) => ({ ...asked, who: asked.asking?.who })),
    (asked) => asked.asking === undefined,
  ),
);

/** `dalbo slices`: every slice, filtered. */
export const SLICES = recorded(
  nameOf("slices"),
  merge(slicesWords, WHY),
  async (ctx, asked, cwd, usage) => {
    const read = writeOf(asked);
    if (asked.asking !== undefined) {
      if (asked.state !== undefined || asked.owner !== undefined) {
        sayUnread(
          ctx,
          message`${optionNamed("changed")} lists changes, never with a filter`,
          usage,
        );
        return UNABLE;
      }
      return showChanged(ctx, cwd, read, asked.asking.who, CHANGED_LOOKS);
    }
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

/** The `slice` commands, read as one: Optique picks the one named, its words as they were. */
export const SLICE_GROUP = or(
  commandOf("slice add", SLICE_ADD.parser),
  commandOf("slice assign", SLICE_ASSIGN.parser),
  commandOf("slice set", SLICE_SET.parser),
  commandOf("slice start", SLICE_START.parser),
);
