import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  becauseFreeTextSchema,
  labelSchema,
  type SlikNumber,
  slikNumberSchema,
  timestampSchema,
} from "../facts/kinds/brands.ts";
import { SLIK_RELATIONS } from "../facts/kinds/sliks.ts";
import { FACTS } from "../facts/schema.ts";
import { type Agent, agentSchema } from "../facts/sliceSchema.ts";
import { RESPONSES, standingOf } from "../sliks/labelRules.ts";
import { agentIconSchema, hexColorSchema, markOf } from "./marks.ts";
import type { PageRow } from "../facts/json/pages/pagesOfRows.ts";
import { ofKind } from "./slices.ts";

/**
 * The sliks' three pages as query functions (slice-012c, Design 2): a message's page, an agent's
 * inbox, and a writer's index of what it wrote to one agent, each from the rows to a typed
 * structure under its zod schema; the templates write the text (`templates/sliks.ts`, R7). Each is
 * null where no row puts the page there (cl-rp1's round 6, 18).
 */

/** A line of a message's text: its first, in a header or an index's line. */
export const slikLineSchema = defaultBranded("SlikLine", z.string()).schema();
/** A message's text after its first line. */
export const slikBodySchema = defaultBranded("SlikBody", z.string()).schema();

/** An agent with its mark (Design 2's stub): its icon and colour. */
export const markedSchema = z.strictObject({
  agent: agentSchema,
  icon: agentIconSchema,
  color: hexColorSchema,
});
export type Marked = Inferred<typeof markedSchema>;
const marked = (agent: Agent): Marked => ({ agent, ...markOf(agent) });

/** A message named by its writer and number. */
export const slikNamedSchema = z.strictObject({ writer: agentSchema, number: slikNumberSchema });

/** What an agent the message is to has done with it: seen, its response, what answered it. */
export const toAgentSchema = z.strictObject({
  agent: markedSchema,
  seen: timestampSchema.nullable(),
  response: z
    .strictObject({ label: labelSchema, because: becauseFreeTextSchema.nullable() })
    .nullable(),
  answeredBy: z.array(slikNamedSchema),
});

/** A message's page: its header's parts, its body, then each agent it's to. */
export const messagePageSchema = z.strictObject({
  writer: markedSchema,
  number: slikNumberSchema,
  at: timestampSchema,
  to: z.array(markedSchema),
  relations: z.array(
    z.strictObject({ relation: z.enum(SLIK_RELATIONS), ...slikNamedSchema.shape }),
  ),
  supersededBy: z.array(slikNamedSchema),
  firstLine: slikLineSchema,
  body: slikBodySchema,
  agents: z.array(toAgentSchema),
});
export type MessagePage = Inferred<typeof messagePageSchema>;

/** An agent's inbox: where it's read up to from each writer, then a line a message it's seen. */
export const inboxPageSchema = z.strictObject({
  agent: markedSchema,
  readUpTo: z.array(slikNamedSchema),
  lines: z.array(
    z.strictObject({
      writer: markedSchema,
      number: slikNumberSchema,
      firstLine: slikLineSchema,
      seen: timestampSchema,
      answeredBy: z.array(slikNamedSchema),
    }),
  ),
});
export type InboxPage = Inferred<typeof inboxPageSchema>;

/** A writer's messages to one agent, a line each, by number. */
export const indexPageSchema = z.strictObject({
  writer: markedSchema,
  to: markedSchema,
  lines: z.array(
    z.strictObject({
      number: slikNumberSchema,
      at: timestampSchema,
      firstLine: slikLineSchema,
      to: z.array(markedSchema),
    }),
  ),
});
export type IndexPage = Inferred<typeof indexPageSchema>;

/** A message as the pages know it, from its `slikWritten`. */
export interface Slik {
  readonly id: string;
  readonly writer: Agent;
  readonly number: SlikNumber;
  readonly at: Inferred<typeof timestampSchema>;
  readonly text: string;
}

/** What the rows say of the sliks, read once, each kind oldest first. */
export interface SlikRows {
  readonly sliks: readonly Slik[];
  readonly to: ReadonlyMap<string, readonly Agent[]>;
  readonly seen: readonly {
    readonly slik: string;
    readonly by: Agent;
    readonly at: Inferred<typeof timestampSchema>;
  }[];
  readonly relations: readonly {
    readonly from: string;
    readonly to: string;
    readonly relation: (typeof SLIK_RELATIONS)[number];
  }[];
  readonly labels: ReturnType<typeof labelsOf>;
}

const byTime = <R extends { readonly atTime: string }>(rows: readonly R[]): readonly R[] =>
  rows.toSorted((a, b) => a.atTime.localeCompare(b.atTime));

const labelsOf = (rows: readonly PageRow[]) =>
  byTime(ofKind(rows, "rowLabelled", FACTS.rowLabelled)).flatMap((row) =>
    row.author === null ? [] : [{ ...row, author: row.author }],
  );

/** A message's addressees by byte order: its rows share one time, and a store lists them in no order of its own. */
const byName = (a: Agent, b: Agent): number => (a < b ? -1 : 1);

/** The rows read for the sliks' pages: each kind's, by time. */
export const slikRowsOf = (rows: readonly PageRow[]): SlikRows => {
  const sliks = byTime(ofKind(rows, "slikWritten", FACTS.slikWritten)).map((row) => ({
    id: row.id,
    writer: agentSchema.parse(row.writtenByAgent),
    number: row.slikNumber,
    at: row.atTime,
    text: row.slikText,
  }));
  const to = new Map<string, Agent[]>();
  for (const row of byTime(ofKind(rows, "slikAddressedTo", FACTS.slikAddressedTo))) {
    const agents = to.get(row.slikId) ?? [];
    const agent = agentSchema.parse(row.toAgent);
    if (!agents.includes(agent)) to.set(row.slikId, [...agents, agent].toSorted(byName));
  }
  const seen = byTime(ofKind(rows, "slikSeen", FACTS.slikSeen)).map((row) => ({
    slik: row.slikId,
    by: agentSchema.parse(row.seenByAgent),
    at: row.atTime,
  }));
  const relations = byTime(ofKind(rows, "slikRelatesTo", FACTS.slikRelatesTo)).map((row) => ({
    from: row.slikId,
    to: row.toSlikId,
    relation: row.relation,
  }));
  return { sliks, to, seen, relations, labels: labelsOf(rows) };
};

/** A message's text: its first line, and the rest, blank lines at its start left out. */
export const linesOf = (text: string) => {
  const [first = "", ...rest] = text.split("\n");
  return {
    firstLine: slikLineSchema.parse(first),
    body: slikBodySchema.parse(rest.join("\n").replace(/^\n+/u, "").trimEnd()),
  };
};

const named = ({ writer, number }: Slik) => ({ writer, number });

/** The message `id` names, by its writer and number; the first written, if two share both. */
const slikOf = (slik: SlikRows, id: string): Slik | undefined =>
  slik.sliks.find((each) => each.id === id);

/** The messages that answer `id` (`re`), written by `agent`, by number. */
const answersOf = (slik: SlikRows, id: string, agent: Agent) =>
  slik.relations
    .filter((each) => each.to === id && each.relation === "re")
    .flatMap((each) => {
      const answer = slikOf(slik, each.from);
      return answer?.writer === agent ? [named(answer)] : [];
    })
    .toSorted((a, b) => a.number - b.number);

/** What `agent` has done with the message `id`: seen when, its response, what answered it. */
const toAgentOf = (slik: SlikRows, id: string, agent: Agent): Inferred<typeof toAgentSchema> => {
  const said = slik.labels.filter((label) => label.aboutId === id);
  const standing = standingOf(said, agent, labelSchema.parse(RESPONSES[0]));
  return {
    agent: marked(agent),
    seen: slik.seen.find((each) => each.slik === id && each.by === agent)?.at ?? null,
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

/** The page of `writer`'s message `n`, or null when no row writes it. */
export const messagePageQuery = (rows: SlikRows, writer: Agent, n: SlikNumber) => {
  const message = rows.sliks.find((each) => each.writer === writer && each.number === n);
  return message === undefined ? null : pageOfMessage(rows, message);
};

/** A message's page, from its own row (slice-012d: the queries' too). */
export const pageOfMessage = (rows: SlikRows, message: Slik): MessagePage => {
  const to = rows.to.get(message.id) ?? [];
  return {
    writer: marked(message.writer),
    number: message.number,
    at: message.at,
    to: to.map((agent) => marked(agent)),
    relations: rows.relations
      .filter((each) => each.from === message.id)
      .flatMap((each) => {
        const other = slikOf(rows, each.to);
        return other === undefined ? [] : [{ relation: each.relation, ...named(other) }];
      }),
    supersededBy: rows.relations
      .filter((each) => each.to === message.id && each.relation === "supersedes")
      .flatMap((each) => {
        const other = slikOf(rows, each.from);
        return other === undefined ? [] : [named(other)];
      }),
    ...linesOf(message.text),
    agents: to.map((agent) => toAgentOf(rows, message.id, agent)),
  };
};

/** How far `agent` has read each writer's messages to it: the last before any it hasn't seen. */
const readUpToOf = (rows: SlikRows, agent: Agent) => {
  const writers = [...new Set(rows.sliks.map(({ writer }) => writer))].toSorted();
  return writers.flatMap((writer) => {
    const theirs = rows.sliks
      .filter((each) => each.writer === writer && (rows.to.get(each.id) ?? []).includes(agent))
      .toSorted((a, b) => a.number - b.number);
    const unseen = theirs.findIndex(
      (each) => !rows.seen.some((seen) => seen.slik === each.id && seen.by === agent),
    );
    const last = theirs.at(unseen === -1 ? -1 : unseen - 1);
    return unseen === 0 || last === undefined ? [] : [named(last)];
  });
};

/** `agent`'s inbox: a line a message it's seen, when first, oldest first; null with none. */
export const inboxPageQuery = (rows: SlikRows, agent: Agent): InboxPage | null => {
  const lines = rows.seen
    .filter(
      (each, at) =>
        each.by === agent &&
        rows.seen.findIndex((one) => one.by === agent && one.slik === each.slik) === at,
    )
    .flatMap((each) => {
      const message = slikOf(rows, each.slik);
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
