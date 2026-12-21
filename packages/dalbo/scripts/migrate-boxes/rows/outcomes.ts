import {
  type AgentName,
  agentNameSchema,
  type SlikNumber,
} from "../../../src/facts/kinds/brands.ts";
import type { FactId } from "../../../src/facts/schema.ts";
import type { NameWritten } from "../read/targets.ts";
import { keyOf, type MessagesAt } from "./messages.ts";

/**
 * Where a message a header or an inbox line names stands (the contract's correspondence; V1): a row, in the store or
 * written by this run; `waiting` on its box, there at the commit with no row yet; `target-not-found`, a box without
 * that number; `no-box-here`, a name no box is. And, for a read, `not-to-me`: a message to others. Pure.
 */

export type Outcome =
  | { readonly kind: "row"; readonly id: FactId }
  | { readonly kind: "waiting"; readonly on: AgentName }
  | { readonly kind: "listed"; readonly why: "target-not-found" | "no-box-here" };

/** What a run knows of where messages are. */
export interface Lookup {
  readonly messages: MessagesAt;
  /** The boxes at the commit, by owner. */
  readonly owners: ReadonlySet<string>;
  /** The agents, `agents.json`'s short names. */
  readonly agents: ReadonlySet<string>;
  /** Each message with a row, by key: the store's, and this run's. */
  readonly held: ReadonlyMap<string, FactId>;
}

/** Where the message `writer`'s `number` stands. */
export const outcomeOf = (lookup: Lookup, writer: NameWritten, number: SlikNumber): Outcome => {
  const key = keyOf(writer, number);
  if (!lookup.agents.has(writer) || !lookup.owners.has(writer)) {
    return { kind: "listed", why: "no-box-here" };
  }
  const id = lookup.held.get(key);
  if (id !== undefined) return { kind: "row", id };
  return lookup.messages.has(key)
    ? { kind: "waiting", on: agentNameSchema.parse(writer) }
    : { kind: "listed", why: "target-not-found" };
};

/** How a read of a message ends: a seen of its row, waiting, or listed. */
export type ReadOutcome = Outcome | { readonly kind: "listed"; readonly why: "not-to-me" };

/** Where a read of `writer`'s `number` by `reader` stands: as `outcomeOf`, or `not-to-me` where it's to others. */
export const readOutcomeOf = (
  lookup: Lookup,
  reader: AgentName,
  writer: NameWritten,
  number: SlikNumber,
): ReadOutcome => {
  const header = lookup.messages.get(keyOf(writer, number))?.header;
  const toOthers =
    header?.kind === "read" && !header.to.some((name) => String(name) === String(reader));
  return toOthers ? { kind: "listed", why: "not-to-me" } : outcomeOf(lookup, writer, number);
};
