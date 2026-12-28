import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  agentSchema,
  becauseFreeTextSchema,
  labelSchema,
  SLIK_RELATIONS,
  slikNumberSchema,
  timestampSchema,
} from "dalbo-facts";
import { agentIconSchema, hexColorSchema } from "#src/pages/marks.ts";
import type { Slik } from "#src/sliks/queries/lookups.ts";
import type { TypedText } from "#src/sliks/txRefusals.ts";

/**
 * What the sliks' three pages are made of, each a typed structure under its zod schema (slice-012c, Design 2): the
 * queries make them from the rows (`pages/sliks.ts`), and the templates write the text.
 */

/** A line of a message's text: its first, in a header or an index's line. */
export const slikLineSchema = defaultBranded("SlikLine", z.string()).schema();
/** A message's text after its first line. */
export const slikBodySchema = defaultBranded("SlikBody", z.string()).schema();

/** A message's text: its first line, and the rest, blank lines at its start left out. */
export const linesOf = (text: Slik["text"] | TypedText) => {
  const [first = "", ...rest] = text.split("\n");
  return {
    firstLine: slikLineSchema.parse(first),
    body: slikBodySchema.parse(rest.join("\n").replace(/^\n+/u, "").trimEnd()),
  };
};

/** An agent with its mark (Design 2's stub): its icon and colour. */
export const markedSchema = z.strictObject({
  agent: agentSchema,
  icon: agentIconSchema,
  color: hexColorSchema,
});
export type Marked = Inferred<typeof markedSchema>;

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
