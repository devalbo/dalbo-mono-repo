import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { slikNumberSchema, timestampSchema } from "../../facts/kinds/brands.ts";
import { factIdSchema } from "../../facts/schema.ts";
import type { Agent } from "../../facts/sliceSchema.ts";
import { agentSchema } from "../../facts/sliceSchema.ts";
import {
  pageOfMessage,
  type Slik,
  messagePageSchema,
  slikLineSchema,
  type SlikRows,
  toAgentSchema,
} from "../../pages/sliks.ts";
import { RESPONSES } from "../labelRules.ts";

/**
 * Three of `poll`'s four parts as query functions (slice-012d, Design 9; contract, "The
 * interfaces"): each from the sliks' rows to a structure under its zod schema, its words apart,
 * and nothing of where it's mounted. `since` is given, worked out where each is mounted (Design 6).
 */

type Page = Inferred<typeof messagePageSchema>;
type Response = Inferred<typeof toAgentSchema>["response"];

/** A direct message labelled `request` as it was written (Design 1): one agent it's to, at entry. */
export const isRequest = (rows: SlikRows, slik: Slik): boolean =>
  (rows.to.get(slik.id) ?? []).length === 1 &&
  rows.labels.some(
    (label) =>
      label.aboutKind === "slikWritten" &&
      label.aboutId === slik.id &&
      label.label === "request" &&
      label.labelledAtEntry,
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
        (rows.to.get(slik.id) ?? []).includes(agent) &&
        !rows.seen.some((one) => one.slik === slik.id && one.by === agent),
    )
    .map((slik) => {
      const page = pageOfMessage(rows, slik);
      const respond = stillOwed(rows, slik, agent) && lineOf(page, agent)?.response === null;
      return { id: factIdSchema.parse(slik.id), page, respond };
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
    .filter(
      (slik) =>
        stillOwed(rows, slik, agent) &&
        rows.seen.some((one) => one.slik === slik.id && one.by === agent),
    )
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
const touchedAt = (rows: SlikRows, id: string, agent: Agent): readonly string[] => [
  ...rows.seen.filter((one) => one.slik === id && one.by === agent).map(({ at }) => at),
  ...rows.labels
    .filter(
      (label) => label.aboutId === id && label.author === agent && RESPONSES.includes(label.label),
    )
    .map(({ atTime }) => atTime),
  ...rows.relations
    .filter((one) => one.to === id && one.relation === "re")
    .flatMap((one) => rows.sliks.filter((slik) => slik.id === one.from && slik.writer === agent))
    .map(({ at }) => at),
];

/** Whether a time is at or after `since`: every one when there's none. */
const freshSince = (since: string | null) => (when: string) => since === null || when >= since;

/**
 * What's happened to `agent`'s own messages at or after `since` (Design 4): a line a reader whose
 * seen, response or answer is that new, with all three as they stand; a line a message the agent
 * superseded since. Oldest message first; null `since`, everything.
 */
export const receipts = (rows: SlikRows, agent: Agent, since: string | null): Receipts =>
  rows.sliks
    .filter((slik) => slik.writer === agent)
    .flatMap((slik): Receipts => {
      const page = pageOfMessage(rows, slik);
      const fresh = freshSince(since);
      const readers = page.agents.flatMap(({ agent: { agent: reader }, ...rest }): Receipts =>
        touchedAt(rows, slik.id, reader).some((when) => fresh(when))
          ? [{ kind: "reader", number: slik.number, ...rest, reader }]
          : [],
      );
      const superseded = page.supersededBy.flatMap(({ writer, number }): Receipts => {
        const by = rows.sliks.find((one) => one.writer === writer && one.number === number);
        return by !== undefined && fresh(by.at)
          ? [{ kind: "superseded", number: slik.number, by: number }]
          : [];
      });
      return [...readers, ...superseded];
    });
