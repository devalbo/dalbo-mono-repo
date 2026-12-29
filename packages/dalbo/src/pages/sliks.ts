import type { Inferred } from "dalbo-brands";
import {
  type Agent,
  agentSchema,
  becauseFreeTextSchema,
  type FactId,
  factIdSchema,
  FACTS,
  labelSchema,
  RESPONSES,
  type SlikNumber,
  standingOf,
  type Timestamp,
} from "dalbo-facts";
import type { PageRow } from "dalbo-store-interface";
import {
  type IndexPage,
  type InboxPage,
  type Marked,
  type MessagePage,
  linesOf,
  type toAgentSchema,
} from "#src/pages/templates/slikShapes.ts";
import {
  lookupsOf,
  type Slik,
  type SlikLookups,
  type SliksHeld,
} from "#src/sliks/queries/lookups.ts";
import { markOf } from "./marks.ts";
import { ofKind } from "./slices.ts";

/**
 * The sliks' three pages as query functions (slice-012c, Design 2): a message's page, an agent's
 * inbox, and a writer's index of what it wrote to one agent, each from the rows to a typed
 * structure under its zod schema; the templates write the text (`templates/sliks.ts`, R7). Each is
 * null where no row puts the page there (cl-rp1's round 6, 18).
 */

const marked = (agent: Agent): Marked => ({ agent, ...markOf(agent) });

/** What the rows say of the messages, what's asked of one by its id, and its page, made once (slice-061, Design 1 and 3). */
export interface SlikRows extends SliksHeld, SlikLookups {
  readonly pageOf: (message: Slik) => MessagePage;
}

const byTime = <R extends { readonly atTime: Timestamp }>(rows: readonly R[]): readonly R[] =>
  rows.toSorted((a, b) => a.atTime.localeCompare(b.atTime));

const labelsOf = (rows: readonly PageRow[]) =>
  byTime(ofKind(rows, "rowLabelled", FACTS.rowLabelled)).flatMap((row) =>
    row.author === null ? [] : [{ ...row, author: row.author }],
  );

/** A message's addressees by byte order: its rows share one time, and a store lists them in no order of its own. */
const byName = (a: Agent, b: Agent) => (a < b ? -1 : 1);

/** The rows read for the sliks' pages: each kind's, by time. */
const heldOf = (rows: readonly PageRow[]): SliksHeld => {
  const sliks = byTime(ofKind(rows, "slikWritten", FACTS.slikWritten)).map((row) => ({
    id: row.id,
    writer: agentSchema.parse(row.writtenByAgent),
    number: row.slikNumber,
    at: row.atTime,
    text: row.slikText,
  }));
  const to = new Map<FactId, readonly Agent[]>();
  for (const row of byTime(ofKind(rows, "slikAddressedTo", FACTS.slikAddressedTo))) {
    const slik = factIdSchema.parse(row.slikId);
    const agents = to.get(slik) ?? [];
    const agent = agentSchema.parse(row.toAgent);
    if (!agents.includes(agent)) to.set(slik, [...agents, agent].toSorted(byName));
  }
  const seen = byTime(ofKind(rows, "slikSeen", FACTS.slikSeen)).map((row) => ({
    slik: factIdSchema.parse(row.slikId),
    by: agentSchema.parse(row.seenByAgent),
    at: row.atTime,
  }));
  const relations = byTime(ofKind(rows, "slikRelatesTo", FACTS.slikRelatesTo)).map((row) => ({
    from: factIdSchema.parse(row.slikId),
    to: factIdSchema.parse(row.toSlikId),
    relation: row.relation,
  }));
  return { sliks, to, seen, relations, labels: labelsOf(rows) };
};

const named = ({ writer, number }: Slik) => ({ writer, number });

/** The messages that answer `id` (`re`), written by `agent`, by number. */
const answersOf = (slik: SlikLookups, id: FactId, agent: Agent) =>
  slik
    .relatedBy(id)
    .filter((each) => each.relation === "re")
    .flatMap((each) => {
      const answer = slik.byId(each.from);
      return answer?.writer === agent ? [named(answer)] : [];
    })
    .toSorted((a, b) => a.number - b.number);

/** What `agent` has done with the message `id`: seen when, its response, what answered it. */
const toAgentOf = (slik: SlikLookups, id: FactId, agent: Agent): Inferred<typeof toAgentSchema> => {
  const standing = standingOf(slik.labelsOf(id), agent, labelSchema.parse(RESPONSES[0]));
  return {
    agent: marked(agent),
    seen: slik.seenOf(id, agent)?.at ?? null,
    response:
      standing === null
        ? null
        : {
            label: standing.label,
            because: becauseFreeTextSchema.nullable().parse(standing.labelledBecause),
          },
    answeredBy: answersOf(slik, id, agent),
  };
};

/** A message's page, from its own row. */
const pageMade = (rows: SliksHeld & SlikLookups, message: Slik): MessagePage => {
  const to = rows.to.get(message.id) ?? [];
  return {
    writer: marked(message.writer),
    number: message.number,
    at: message.at,
    to: to.map((agent) => marked(agent)),
    relations: rows.relatesTo(message.id).flatMap((each) => {
      const other = rows.byId(each.to);
      return other === undefined ? [] : [{ relation: each.relation, ...named(other) }];
    }),
    supersededBy: rows
      .relatedBy(message.id)
      .filter((each) => each.relation === "supersedes")
      .flatMap((each) => {
        const other = rows.byId(each.from);
        return other === undefined ? [] : [named(other)];
      }),
    ...linesOf(message.text),
    agents: to.map((agent) => toAgentOf(rows, message.id, agent)),
  };
};

/** The rows with what's asked of one message put by its id, and each page kept once it's made (slice-061). */
export const lookedUp = (held: SliksHeld): SlikRows => {
  const rows = { ...held, ...lookupsOf(held) };
  const pages = new Map<Slik, MessagePage>();
  const pageOf = (message: Slik): MessagePage => {
    const page = pages.get(message) ?? pageMade(rows, message);
    pages.set(message, page);
    return page;
  };
  return { ...rows, pageOf };
};

export const slikRowsOf = (rows: readonly PageRow[]): SlikRows => lookedUp(heldOf(rows));

/** A message's page, from its own row (slice-012d: the queries' too). */
export const pageOfMessage = (rows: SlikRows, message: Slik): MessagePage => rows.pageOf(message);

/** The page of `writer`'s message `n`, or null when no row writes it. */
export const messagePageQuery = (rows: SlikRows, writer: Agent, n: SlikNumber) => {
  const message = rows.byNumber(writer, n);
  return message === undefined ? null : pageOfMessage(rows, message);
};

/** How far `agent` has read each writer's messages to it: the last before any it hasn't seen. */
const readUpToOf = (rows: SlikRows, agent: Agent) => {
  const toThem = rows.sliks.filter(({ id }) => (rows.to.get(id) ?? []).includes(agent));
  const byWriter = [...Map.groupBy(toThem, ({ writer }) => writer)];
  return byWriter
    .toSorted(([a], [b]) => byName(a, b))
    .flatMap(([, written]) => {
      const theirs = written.toSorted((a, b) => a.number - b.number);
      const unseen = theirs.findIndex(({ id }) => rows.seenOf(id, agent) === undefined);
      const last = theirs.at(unseen === -1 ? -1 : unseen - 1);
      return unseen === 0 || last === undefined ? [] : [named(last)];
    });
};

/** `agent`'s inbox: a line a message it's seen, when first, oldest first; null with none. */
export const inboxPageQuery = (rows: SlikRows, agent: Agent): InboxPage | null => {
  const lines = rows.seen
    .filter((each) => rows.seenOf(each.slik, agent) === each)
    .flatMap((each) => {
      const message = rows.byId(each.slik);
      if (message === undefined) return [];
      return [
        {
          writer: marked(message.writer),
          number: message.number,
          firstLine: linesOf(message.text).firstLine,
          seen: each.at,
          answeredBy: answersOf(rows, message.id, agent),
        },
      ];
    });
  return lines.length === 0
    ? null
    : { agent: marked(agent), readUpTo: readUpToOf(rows, agent), lines };
};

/** `writer`'s messages to `to`, by number; null with none. */
export const indexPageQuery = (rows: SlikRows, writer: Agent, to: Agent): IndexPage | null => {
  const lines = rows.sliks
    .filter((each) => each.writer === writer)
    .toSorted((a, b) => a.number - b.number)
    .flatMap((each) => {
      const agents = rows.to.get(each.id) ?? [];
      if (!agents.includes(to)) return [];
      const { number, at } = each;
      return [
        {
          number,
          at,
          firstLine: linesOf(each.text).firstLine,
          to: agents.map((agent) => marked(agent)),
        },
      ];
    });
  return lines.length === 0 ? null : { writer: marked(writer), to: marked(to), lines };
};
