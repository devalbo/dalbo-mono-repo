import { map, merge, object, optional, or } from "@optique/core";
import { WHY } from "#src/recording/why.ts";
import { lineBreak, message, value as valueOf } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import {
  type RelayAddress,
  type Agent,
  agentSchema,
  noteSchema,
  planPathSchema,
  purposeSchema,
  sliceIdSchema,
  sliceNameSchema,
  sliceStateSchema,
} from "dalbo-facts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { assignSlice, defineSlice } from "#src/commands/sliceAdd.ts";
import { updateSlice } from "#src/commands/sliceSet.ts";
import { runStart, START_WORDS } from "#src/commands/starting/startCli.ts";
import { printStartsAgain } from "#src/commands/starting/startsAgain.ts";
import { listSlices } from "#src/commands/slicesListed.ts";
import type { WriteArgs } from "#src/commands/storeAccess.ts";
import { asMeOf } from "#src/commands/storeChoice.ts";
import { recorded } from "#src/recording/recorded.ts";
import { author, relay } from "#src/catalog/common.ts";
import { argumentOf, commandOf, flagOf, nameOf, valuedOf } from "#src/catalog/parsers.ts";
import { whoWords } from "#src/sliks/agentAsked.ts";
import { showChanged } from "#src/sliks/reads/changedCli.ts";
import { POLL_LOOKS } from "#src/poll/pollWords.ts";
import { anyOf, lookedForBy } from "#src/sliks/reads/looks.ts";
import { PASSED, refuse, sayUnread, settle, UNABLE } from "./args.ts";
import { renderSigned, renderSlices } from "./renderSlices.ts";
import { idOf, printSet, wrote } from "./slicePrint.ts";
import { optionNamed } from "#src/catalog/said.ts";

/** Values Optique stands in while it reads: any of each type does. */
const SLICE = sliceIdSchema.parse("slice-001");
const AGENT = agentSchema.parse("devalbo");

/** The slice command `command` acts on: its own entry's words, as `slice start`'s say a purpose subslice. */
const sliceOf = (command: "slice assign" | "slice set" | "slice start") =>
  argumentOf(command, "slice", sliceIdSchema, SLICE);
export { author, relay } from "#src/catalog/common.ts";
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
    const defined = await defineSlice(ctx, cwd, writeOf(asked), given);
    return settle(ctx, defined, (added) => {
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
    if (!agent.success) return refuse(ctx, agent.error);
    const said = shownWords(`${idOf(ctx, slice)} assigned`);
    const assigned = await assignSlice(ctx, cwd, writeOf(asked), {
      slice,
      agent: agent.data,
      note: asked.note ?? null,
    });
    return wrote(ctx, said, assigned);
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
    const moved = await updateSlice(ctx, cwd, writeOf(asked), given);
    return settle(ctx, moved, (done) => printSet(ctx, slice, done));
  },
);

/** `dalbo slice start`: a slice's branch and plan, or a purpose subslice's branch. */
export const SLICE_START = recorded(
  nameOf("slice start"),
  merge(START_WORDS, WHY),
  (ctx, asked, cwd, usage) => runStart(ctx, asked, { write: writeOf(asked), cwd, usage }),
);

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
