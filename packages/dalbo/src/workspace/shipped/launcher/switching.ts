import type { Agent, FileText } from "dalbo-facts";
import type { BuiltFor, OnAfter, UseAsked } from "#src/workspace/shipped/builtHere.contract.ts";
import { theseIn } from "./flag.ts";

/** What `pnpm dalbo:use` is asked, and what it says (slice-045d, Design 11). It loads nothing, as the launcher doesn't: it has to work where dalbo doesn't. */

const EVERYONE: BuiltFor = { is: "everyone" };

export const USE_USAGE = `usage: pnpm dalbo:use                             the build in use, and who it's on for
       pnpm dalbo:use built                       on for everyone
       pnpm dalbo:use built --for <agent>...      on for these too
       pnpm dalbo:use source                      off, for everyone
       pnpm dalbo:use source --for <agent>...     off for these alone`;

/** Those named after `--for`; null where one isn't an agent's name. */
const namedIn = (typed: FileText): UseAsked | null => {
  const [names = ""] = /(?<=^(?:built|source) --for ).*$/u.exec(typed) ?? [];
  const words = names.split(" ");
  const who = theseIn(words);
  return who === null ? null : { is: typed.startsWith("built") ? "built" : "source", for: who };
};

/** What's asked by what was typed after it; null for words it doesn't know, so nobody is switched by a slip. */
export const switchAsked = (typed: FileText): UseAsked | null => {
  switch (typed) {
    case "":
      return { is: "tell" };
    case "built":
      return { is: "built", for: EVERYONE };
    case "source":
      return { is: "source", for: EVERYONE };
    default:
      return namedIn(typed);
  }
};

const these = (agents: readonly Agent[]): BuiltFor | null =>
  agents.length === 0 ? null : { is: "these", agents };

/** These as well as whoever it was on for. */
const withThese = (before: BuiltFor | null, agents: readonly Agent[]): BuiltFor | null => {
  if (before === null) return these(agents);
  if (before.is === "everyone") return before;
  const more = agents.filter((agent) => !before.agents.includes(agent));
  return these([...before.agents, ...more]);
};

/** All but these. */
const withoutThese = (before: BuiltFor | null, agents: readonly Agent[]) => {
  if (before === null) return null;
  const stays = (agent: Agent) => !agents.includes(agent);
  return before.is === "everyone" ? undefined : these(before.agents.filter(stays));
};

export const onAfter: OnAfter = (before, asked) => {
  if (asked.for.is === "everyone") return asked.is === "built" ? asked.for : null;
  return (asked.is === "built" ? withThese : withoutThese)(before, asked.for.agents);
};

/** Who it's on for, in a line. */
export const onForSaid = (builtFor: BuiltFor | null) => {
  if (builtFor === null)
    return "dalbo: the built dalbo is on for nobody: each folder runs its own source";
  return builtFor.is === "everyone"
    ? "dalbo: the built dalbo is on for everyone"
    : `dalbo: the built dalbo is on for ${builtFor.agents.join(", ")}; anyone else runs their folder's source`;
};
