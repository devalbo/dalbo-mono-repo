import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { timestampSchema } from "../../facts/kinds/brands.ts";
import { type Agent, agentSchema } from "../../facts/sliceSchema.ts";
import { messagePageSchema, pageOfMessage, type Slik, slikNamedSchema } from "../../pages/sliks.ts";
import { ownersNow } from "./changed.ts";
import { isRequest, newSliks, owed } from "./sliks.ts";
import type {
  AgentsOf,
  Listed,
  ListedOf,
  Standing,
  StandingOf,
  Unread,
  UnreadOf,
} from "./views.contract.ts";

/**
 * The views over the messages (slice-012e, Design 5; the contract's IF-02): each from the rows to
 * a structure under its zod schema, held to the contract's type, its words apart. Unseen and owed
 * are slice-012d's `newSliks` and `owed`, never a second definition.
 */

/** Not an agent: a message to nobody has no one it's to (answer 13). */
const NOBODY = "nobody";

/** An agent named in a read, never `nobody` (answer 19): `--to`, `--from` and `--agent`, refused `VALUE_INVALID`. */
export const namedSchema = agentSchema.refine((agent) => agent !== NOBODY, {
  error: "nobody isn't an agent: name one",
});

/** Byte order, of names never equal: each is once in what's sorted. */
const byBytes = (a: string, b: string): number => (a < b ? -1 : 1);

export const agentsSchema = z.array(agentSchema);

export const agentsOf: AgentsOf = (rows, slices) => {
  // an owner's name and an agent's are one pattern, so every owner reads as one
  const owners = [...ownersNow(slices).values()].map((owner) => agentSchema.parse(owner));
  const named = [...rows.sliks.map(({ writer }) => writer), ...[...rows.to.values()].flat()];
  return [...new Set([...named, ...owners])].filter((agent) => agent !== NOBODY).toSorted(byBytes);
};

const oldestSchema = z.strictObject({ ...slikNamedSchema.shape, at: timestampSchema });
type Oldest = Inferred<typeof oldestSchema>;

export const unreadSchema: z.ZodType<Unread> = z.array(
  z.strictObject({ agent: agentSchema, count: z.number().int().min(1), oldest: oldestSchema }),
);

/** The earlier of two messages: by the time written, then writer, then number (answer 8). */
const earlier = (a: Oldest, b: Oldest): number =>
  a.at === b.at
    ? a.writer === b.writer
      ? a.number - b.number
      : byBytes(a.writer, b.writer)
    : byBytes(a.at, b.at);

export const unread: UnreadOf = (rows, slices) =>
  agentsOf(rows, slices).flatMap((agent) => {
    const [oldest] = newSliks(rows, agent)
      .map(({ page }) => ({ writer: page.writer.agent, number: page.number, at: page.at }))
      .toSorted(earlier);
    if (oldest === undefined) return [];
    return [{ agent, count: newSliks(rows, agent).length, oldest }];
  });

export const listedSchema: z.ZodType<Listed> = z.array(
  z.strictObject({ page: messagePageSchema, request: z.boolean() }),
);

/** `<writer>/<N>`: a message's key, by which `owed`'s lines are matched. */
const keyOf = ({ writer, number }: { readonly writer: Agent; readonly number: number }): string =>
  `${writer}/${String(number)}`;

export const listed: ListedOf = (rows, { from, to, unseen, owed: owes }) => {
  const unseenIds = new Set(to === null ? [] : newSliks(rows, to).map(({ id }) => String(id)));
  const owedKeys = new Set(to === null ? [] : owed(rows, to).map((line) => keyOf(line)));
  const kept = (slik: Slik): boolean =>
    (from === null || slik.writer === from) &&
    (to === null || (rows.to.get(slik.id) ?? []).includes(to)) &&
    (!unseen || unseenIds.has(slik.id)) &&
    (!owes || owedKeys.has(keyOf(slik)));
  return rows.sliks
    .filter((slik) => kept(slik))
    .map((slik) => ({ page: pageOfMessage(rows, slik), request: isRequest(rows, slik) }));
};

export const standingSchema: z.ZodType<Standing> = z.array(
  z.strictObject({
    agent: agentSchema,
    unseen: z.number().int().min(0),
    owed: z.number().int().min(0),
  }),
);

export const standing: StandingOf = (rows, slices) =>
  agentsOf(rows, slices).map((agent) => ({
    agent,
    unseen: newSliks(rows, agent).length,
    owed: owed(rows, agent).length,
  }));
