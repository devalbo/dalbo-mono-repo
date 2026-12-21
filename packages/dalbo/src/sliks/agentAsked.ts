import { map, optional, or } from "@optique/core";
import { lineBreak, message, value } from "@optique/core/message";
import type { Context } from "../adapters/ports.ts";
import { wordOf } from "../catalog/ids.ts";
import { argumentOf, flagOf } from "../catalog/parsers.ts";
import { type CommandResult, failed, succeeded } from "../commands/result.ts";
import { type Agent, agentSchema } from "../facts/sliceSchema.ts";

/**
 * The agent a command acts for (slice-012d; the catalog's `<agent>`): named in full, or `--self`,
 * the agent running it, from `DALBO_CLANKER`, said back first. Nothing implied: neither is
 * refused, `AGENT_REQUIRED`; `--self` with `DALBO_CLANKER` unset or empty, `CLANKER_REQUIRED`
 * (the contract's answer 16).
 */

/** The commands that act for one agent, as their catalog entries name the argument. */
export type ForOne = "sliks rx" | "sliks owed" | "sliks receipts" | "slices" | "poll";

/** A command as its refusals name it: `slices` by its `--changed`, the one use of its agent. */
const namedAs = (command: ForOne): string =>
  command === "slices" ? `${command} ${wordOf("changed")}` : command;

/** What was typed: the agent's name, `--self`, or neither. */
export type Who = { readonly agent: Agent } | { readonly self: true } | undefined;

/** The words: an agent, or `--self`, or neither, refused once the command runs. */
export const whoWords = (command: ForOne) =>
  optional(
    or(
      map(argumentOf(command, "agent", agentSchema, agentSchema.parse("cl-vk7")), (agent) => ({
        agent,
      })),
      map(flagOf("self"), () => ({ self: true as const })),
    ),
  );

/** The agent it acts for, and the line said back first where it was `--self`; or the refusal. */
export interface Asked {
  readonly agent: Agent;
  readonly said: string | null;
}

/** `--self`, as the catalog spells it. */
const SELF = wordOf("self");

/** Who `who` names, in a session started as `DALBO_CLANKER` says, for `command`. */
export const agentAsked = (ctx: Context, command: ForOne, who: Who): CommandResult<Asked> => {
  if (who === undefined)
    return failed(
      "AGENT_REQUIRED",
      message`${namedAs(command)} needs an agent: name one, or ${SELF}${lineBreak()}did you mean: dalbo ${namedAs(command)} ${SELF}`,
    );
  if ("agent" in who) return succeeded({ agent: who.agent, said: null });
  if (ctx.env.clanker === null)
    return failed(
      "CLANKER_REQUIRED",
      message`${SELF} needs DALBO_CLANKER, and it isn't set${lineBreak()}start the session as yourself: DALBO_CLANKER=<you> DALBO_AUTHOR=<you> claude`,
    );
  const clanker = agentSchema.safeParse(ctx.env.clanker);
  if (!clanker.success)
    return failed(
      "AGENT_INVALID",
      message`DALBO_CLANKER is ${value(ctx.env.clanker)}, not an agent's name${lineBreak()}start the session as yourself: DALBO_CLANKER=<you> DALBO_AUTHOR=<you> claude`,
    );
  return succeeded({
    agent: clanker.data,
    said: `${SELF} is ${clanker.data}, from DALBO_CLANKER`,
  });
};

/**
 * `--self` naming another than the run's author, refused `AGENT_NOT_YOU` by every command taking it
 * (the contract's answer 27: `--self` means whoever runs it); null where it's the author, or an
 * agent was named.
 */
export const selfNotYou = (
  command: ForOne,
  { agent, said }: Asked,
  me: Agent,
): CommandResult<never> | null =>
  said !== null && agent !== me ? notYou(command, agent, me) : null;

/** Refused, `AGENT_NOT_YOU`: a command acting for one agent is run by that agent alone. */
export const notYou = (command: ForOne, agent: Agent, me: Agent): CommandResult<never> =>
  failed(
    "AGENT_NOT_YOU",
    message`${value(agent)} isn't who's running this: you're ${value(me)}${lineBreak()}did you mean: dalbo ${namedAs(command)} ${me}`,
  );
