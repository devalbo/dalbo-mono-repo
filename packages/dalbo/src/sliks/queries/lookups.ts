import type { Inferred } from "dalbo-brands";
import type {
  Agent,
  FactId,
  FACTS,
  rowIdSchema,
  SLIK_RELATIONS,
  SlikNumber,
  StoredHead,
  Timestamp,
} from "dalbo-facts";
import { once } from "./once.ts";

/**
 * What the rows say of the messages, and what's asked of one message put by its id, once, when it's first asked for
 * (slice-061): so a message is looked up, never searched for, and twice the messages is twice the work, not four times.
 */

/** A message as the pages know it, from its `slikWritten`. */
export interface Slik {
  readonly id: FactId;
  readonly writer: Agent;
  readonly number: SlikNumber;
  readonly at: Timestamp;
  readonly text: Inferred<typeof FACTS.slikWritten>["slikText"];
}

/** What names a message to people, as `cl-vk7/12` does: who wrote it, and its number of theirs. */
export type SlikKey = Pick<Slik, "writer" | "number">;

/** Who has seen a message, and when. */
export interface SlikSeen {
  readonly slik: FactId;
  readonly by: Agent;
  readonly at: Timestamp;
}

/** What a message has to do with another. */
export interface SlikRelated {
  readonly from: FactId;
  readonly to: FactId;
  readonly relation: (typeof SLIK_RELATIONS)[number];
}

/** What an agent said of a row, a message or not, by a label. */
export type SlikLabelled = Inferred<typeof FACTS.rowLabelled> &
  StoredHead & { readonly author: Agent };

/** What the rows say of the messages, read once, each kind oldest first. */
export interface SliksHeld {
  readonly sliks: readonly Slik[];
  readonly to: ReadonlyMap<FactId, readonly Agent[]>;
  readonly seen: readonly SlikSeen[];
  readonly relations: readonly SlikRelated[];
  readonly labels: readonly SlikLabelled[];
}

/** What's asked of one message: each keeps its list's order, and where two share a key, the first is had. */
export interface SlikLookups {
  readonly byId: (id: FactId) => Slik | undefined;
  readonly byNumber: (writer: Agent, number: SlikNumber) => Slik | undefined;
  readonly relatesTo: (id: FactId) => readonly SlikRelated[];
  readonly relatedBy: (id: FactId) => readonly SlikRelated[];
  readonly seenOf: (id: FactId, agent: Agent) => SlikSeen | undefined;
  readonly seenAllOf: (id: FactId) => readonly SlikSeen[];
  readonly labelsOf: (id: FactId) => readonly SlikLabelled[];
}

/** Each writer's messages by number, the first where two share one: gone through once, however many are asked for. */
export const numbered = <M extends SlikKey>(
  messages: readonly M[],
): ReadonlyMap<Agent, ReadonlyMap<SlikNumber, M>> =>
  new Map(
    [...Map.groupBy(messages, ({ writer }) => writer)].map(([writer, theirs]) => [
      writer,
      new Map(theirs.toReversed().map((each) => [each.number, each])),
    ]),
  );

/** A list by the message each is about, asked for one message at a time. */
const listsBy = <R>(
  rows: readonly R[],
  idOf: (row: R) => FactId | Inferred<typeof rowIdSchema>,
): ((id: FactId) => readonly R[]) => {
  const lists = once(() => Map.groupBy(rows, (row) => String(idOf(row))));
  return (id) => lists().get(String(id)) ?? [];
};

export const lookupsOf = ({ sliks, seen, relations, labels }: SliksHeld): SlikLookups => {
  const ids = once(() => new Map(sliks.toReversed().map((each) => [each.id, each])));
  const numbers = once(() => numbered(sliks));
  const seenAllOf = listsBy(seen, ({ slik }) => slik);
  return {
    byId: (id) => ids().get(id),
    byNumber: (writer, number) => numbers().get(writer)?.get(number),
    relatesTo: listsBy(relations, ({ from }) => from),
    relatedBy: listsBy(relations, ({ to }) => to),
    seenOf: (id, agent) => seenAllOf(id).find(({ by }) => by === agent),
    seenAllOf,
    labelsOf: listsBy(labels, ({ aboutId }) => aboutId),
  };
};
