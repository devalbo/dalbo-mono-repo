import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  slikNumberSchema,
  type Timestamp,
  timestampSchema,
  factIdSchema,
  type FactId,
  type Agent,
  agentSchema,
  RESPONSES,
} from "dalbo-facts";
import { pageOfMessage, type SlikRows } from "#src/pages/sliks.ts";
import {
  messagePageSchema,
  slikLineSchema,
  toAgentSchema,
} from "#src/pages/templates/slikShapes.ts";
import type { Slik } from "./lookups.ts";
import { type Told, tells } from "./since.ts";

/**
 * Three of `poll`'s four parts as query functions (slice-012d, Design 9; contract, "The
 * interfaces"): each from the sliks' rows to a structure under its zod schema, its words apart,
 * and nothing of where it's mounted. What a look tells is given, worked out where each is mounted (Design 6).
 */

type Page = Inferred<typeof messagePageSchema>;
type Response = Inferred<typeof toAgentSchema>["response"];

/** A direct message labelled `request` as it was written (Design 1): one agent it's to, at entry. */
export const isRequest = (rows: SlikRows, slik: Slik): boolean =>
  (rows.to.get(slik.id) ?? []).length === 1 &&
  rows
    .labelsOf(slik.id)
    .some(
      (label) =>
        label.aboutKind === "slikWritten" && label.label === "request" && label.labelledAtEntry,
    );

/** What `agent` has done with the message: its line on the page. */
const lineOf = (page: Page, agent: Agent) => page.agents.find((one) => one.agent.agent === agent);

/**
 * Still owed by `agent` (Design 3): a request to it, not answered by its own `re`, not declined,
 * not superseded; seen or not, as `rx` asks for a response to one unseen.
 */
const stillOwed = (rows: SlikRows, slik: Slik, agent: Agent): boolean => {
  if (!isRequest(rows, slik)) return false;
  const page = pageOfMessage(rows, slik);
  const line = lineOf(page, agent);
  return (
    line !== undefined &&
    page.supersededBy.length === 0 &&
    line.answeredBy.length === 0 &&
    line.response?.label !== "declined"
  );
};

export const newSliksSchema = z.array(
  z.strictObject({ id: factIdSchema, page: messagePageSchema, respond: z.boolean() }),
);
export type NewSliks = Inferred<typeof newSliksSchema>;

/**
 * The messages to `agent` it hasn't seen, oldest first, each its page and whether it asks for a
 * response (Design 2): a request still owed with no response given, never one answered unseen.
 */
export const newSliks = (rows: SlikRows, agent: Agent): NewSliks =>
  rows.sliks
    .filter(
      (slik) =>
        (rows.to.get(slik.id) ?? []).includes(agent) && rows.seenOf(slik.id, agent) === undefined,
    )
    .map((slik) => {
      const page = pageOfMessage(rows, slik);
      const respond = stillOwed(rows, slik, agent) && lineOf(page, agent)?.response === null;
      return { id: slik.id, page, respond };
    });

export const owedSchema = z.array(
  z.strictObject({
    writer: agentSchema,
    number: slikNumberSchema,
    at: timestampSchema,
    firstLine: slikLineSchema,
    response: toAgentSchema.shape.response,
  }),
);
export type Owed = Inferred<typeof owedSchema>;

/** Each direct request `agent` has seen and still owes (Design 3), oldest first, with its response. */
export const owed = (rows: SlikRows, agent: Agent): Owed =>
  rows.sliks
    .filter((slik) => stillOwed(rows, slik, agent) && rows.seenOf(slik.id, agent) !== undefined)
    .map((slik) => {
      const page = pageOfMessage(rows, slik);
      const response: Response = lineOf(page, agent)?.response ?? null;
      return {
        writer: slik.writer,
        number: slik.number,
        at: slik.at,
        firstLine: page.firstLine,
        response,
      };
    });

export const receiptsSchema = z.array(
  z.discriminatedUnion("kind", [
    z.strictObject({
      kind: z.literal("reader"),
      number: slikNumberSchema,
      ...toAgentSchema.omit({ agent: true }).shape,
      reader: agentSchema,
    }),
    z.strictObject({
      kind: z.literal("superseded"),
      number: slikNumberSchema,
      by: slikNumberSchema,
    }),
  ]),
);
export type Receipts = Inferred<typeof receiptsSchema>;

/** When `agent` did something with message `id`: its seen, its response, its answers; any other label of its, never. */
const touchedAt = (rows: SlikRows, id: FactId, agent: Agent): readonly Timestamp[] => [
  ...rows
    .seenAllOf(id)
    .filter(({ by }) => by === agent)
    .map(({ at }) => at),
  ...rows
    .labelsOf(id)
    .filter((label) => label.author === agent && RESPONSES.includes(label.label))
    .map(({ atTime }) => atTime),
  ...rows
    .relatedBy(id)
    .filter((one) => one.relation === "re")
    .flatMap((one) => {
      const answer = rows.byId(one.from);
      return answer?.writer === agent ? [answer.at] : [];
    }),
];

/**
 * What's happened to `agent`'s own messages that a look tells (Design 4; slice-033c, Design 7): a line a reader whose
 * seen, response or answer is that new, with all three as they stand; a line a message the agent
 * superseded since. Oldest message first; an agent's first look, everything.
 */
export const receipts = (rows: SlikRows, agent: Agent, told: Told): Receipts =>
  rows.sliks
    .filter((slik) => slik.writer === agent)
    .flatMap((slik): Receipts => {
      const page = pageOfMessage(rows, slik);
      const readers = page.agents.flatMap(({ agent: { agent: reader }, ...rest }): Receipts =>
        touchedAt(rows, slik.id, reader).some((when) => tells(told, when))
          ? [{ kind: "reader", number: slik.number, ...rest, reader }]
          : [],
      );
      const superseded = page.supersededBy.flatMap(({ writer, number }): Receipts => {
        const by = rows.byNumber(writer, number);
        return by !== undefined && tells(told, by.at)
          ? [{ kind: "superseded", number: slik.number, by: number }]
          : [];
      });
      return [...readers, ...superseded];
    });
