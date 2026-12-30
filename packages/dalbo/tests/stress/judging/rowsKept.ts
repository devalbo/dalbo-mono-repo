import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type HeldRows, type Row, rowSchema } from "#tests/stress/running/held.ts";
import { askedSchema, type Ran, type TryFault } from "./judged.contract.ts";
import type { Count } from "./setting.ts";
import { allAlike, type Compared, comparedSchema, fault, twice, wrongWith } from "./judged.ts";

/**
 * What says whether a try kept all it wrote, beside its messages (slice-031e): each address, label and seen mark it asked
 * for is there once, nothing else of those kinds is, and every row of every kind is the same in every store.
 */

/** An address, a label or a seen mark, in a reader's words: `cl-d labels cl-a/1 accepted`. */
const keptSchema = defaultBranded("KeptWords", z.string().min(1)).schema();
export type Kept = Inferred<typeof keptSchema>;

/** Who a row is by or to, and what it says. */
const saidSchema = defaultBranded("SaidInRow", z.string()).schema();
type Said = Inferred<typeof saidSchema>;
const idSchema = rowSchema.shape.id;

/** The fields read of each kind of row a try asks for; a row of one without them is none dalbo wrote, and stops the case. */
const messageSchema = rowSchema.extend({
  writtenByAgent: saidSchema,
  slikNumber: counted("a message's number, its author's own count", z.int().positive()),
  slikText: saidSchema,
});
const addressSchema = rowSchema.extend({ slikId: idSchema, toAgent: saidSchema });
const labelSchema = rowSchema.extend({ author: saidSchema, aboutId: idSchema, label: saidSchema });
const seenSchema = rowSchema.extend({ seenByAgent: saidSchema, slikId: idSchema });

/** A message's name: one sent before has a number the try knows, `cl-a/1`; one a try sent, what it says. */
const nameSchema = defaultBranded("MessageName", z.string().min(1)).schema();
type MessageName = Inferred<typeof nameSchema>;
const sentIn = (by: Said, words: Said): MessageName => nameSchema.parse(`${by}'s "${words}"`);

const isTo = (message: MessageName, to: Said): Kept => keptSchema.parse(`${message} is to ${to}`);
const labels = (by: Said, message: MessageName, label: Said): Kept =>
  keptSchema.parse(`${by} labels ${message} ${label}`);
const saw = (by: Said, message: MessageName): Kept => keptSchema.parse(`${by} saw ${message}`);

/** As a case writes them, before their schemas have read them. */
type Written = z.input<typeof saidSchema>;
/** What sending `words` keeps beside the message: whom it's to, and that it's a request, as dalbo labels one unasked. */
export const keptBySending = (by: Written, words: Written, to: Written): readonly Kept[] => {
  const asked = askedSchema.parse({ by, words });
  const author = saidSchema.parse(asked.by);
  const message = sentIn(author, saidSchema.parse(asked.words));
  return [
    isTo(message, saidSchema.parse(to)),
    labels(author, message, saidSchema.parse("request")),
  ];
};
export const keptByLabelling = (by: Written, message: Written, label: Written): Kept =>
  labels(saidSchema.parse(by), nameSchema.parse(message), saidSchema.parse(label));
export const keptByPolling = (by: Written, message: Written): Kept =>
  saw(saidSchema.parse(by), nameSchema.parse(message));

type Message = Inferred<typeof messageSchema>;
const messagesIn = (rows: readonly Row[]): readonly Message[] =>
  rows.filter(({ type }) => type === "slikWritten").map((row) => messageSchema.parse(row));
type Names = ReadonlyMap<Row["id"], MessageName>;
/** Each message's name by its ID: the try's own, and those sent before it. */
const namesIn = (was: readonly Row[], rows: readonly Row[]): Names => {
  const names = new Map<Row["id"], MessageName>();
  for (const { id, writtenByAgent, slikText } of messagesIn(rows))
    names.set(id, sentIn(writtenByAgent, slikText));
  for (const { id, writtenByAgent, slikNumber } of messagesIn(was))
    names.set(id, nameSchema.parse(`${writtenByAgent}/${slikNumber}`));
  return names;
};

const NOT_THERE = nameSchema.parse("a message that isn't there");
/** What a row keeps, in a reader's words; nothing for a kind no try asks for. */
const wordsOf = (row: Row, names: Names): readonly Kept[] => {
  const about = (id: Row["id"]): MessageName => names.get(id) ?? NOT_THERE;
  if (row.type === "slikAddressedTo") {
    const { slikId, toAgent } = addressSchema.parse(row);
    return [isTo(about(slikId), toAgent)];
  }
  if (row.type === "rowLabelled") {
    const { author, aboutId, label } = labelSchema.parse(row);
    return [labels(author, about(aboutId), label)];
  }
  if (row.type !== "slikSeen") return [];
  const { seenByAgent, slikId } = seenSchema.parse(row);
  return [saw(seenByAgent, about(slikId))];
};

/** A row as the same text whatever the order a store gives its fields in. */
const textOf = (row: Row): Compared =>
  comparedSchema.parse(JSON.stringify(row, Object.keys(row).toSorted()));

/** Each kind whose rows aren't the same in every store. */
const differing = (added: HeldRows): readonly Row["type"][] => {
  const stores = [...added.values()];
  const kinds = [...new Set(stores.flatMap((rows) => rows.map(({ type }) => type)))];
  return kinds.filter(
    (kind) =>
      !allAlike(
        stores.map((rows) => rows.filter(({ type }) => type === kind).map((row) => textOf(row))),
      ),
  );
};

/** `was` is what the try began with, and `added` each store's rows since. */
interface Judged {
  readonly was: readonly Row[];
  readonly added: HeldRows;
  readonly asked: readonly Kept[];
}
export const judgeKept = ({ was, added, asked }: Judged): readonly TryFault[] => [
  ...(added.size === 0 || asked.length === 0
    ? [fault("nothing-looked-at", "no store, or nothing asked to be kept", null)]
    : []),
  ...[...added].flatMap(([store, rows]) => {
    const names = namesIn(was, rows);
    const there = rows.flatMap((row) => wordsOf(row, names));
    return [
      ...asked.filter((one) => !there.includes(one)).map((one) => fault("lost", one, store)),
      ...twice(there).map((one) => fault("kept-twice", one, store)),
      ...there.filter((one) => !asked.includes(one)).map((one) => fault("not-sent", one, store)),
    ];
  }),
  ...differing(added).map((kind) => fault("stores-differ", `their ${kind} rows`, null)),
];

/** A relay that kept nothing had nothing synced with it, so the try was one with no relay. Null where the case has none. */
export const judgeRelay = (kept: Count | null): readonly TryFault[] =>
  kept === 0 ? [fault("nothing-looked-at", "the relay kept no message", null)] : [];

/** `usage --locks`' columns, a line a command and a lock: the longest wait, and the longest hold. */
const LOCK_LINE = /\d+ ms\s+(?<wait>\d+) ms\s+\d+ ms\s+(?<hold>\d+) ms$/gmu;
const lockMsSchema = counted("ms a lock was waited for, or held", z.number().nonnegative());
type LockMs = Inferred<typeof lockMsSchema>;
export interface LongestLocks {
  readonly longestWaitMs: LockMs | null;
  readonly longestHoldMs: LockMs | null;
}

/** The longest there were, and what was wrong with what said so. */
interface LocksRead {
  readonly longest: LongestLocks;
  readonly faults: readonly TryFault[];
}

/**
 * The longest any lock was waited for and held, `before` counted in, from what `usage --locks` printed. It's the first
 * command after the others, so where the stores differ it's the one refused; and a line read nowhere is a fault, not 0 ms.
 */
export const locksRead = (usage: Ran, before: LongestLocks): LocksRead => {
  const ended = wrongWith(usage);
  if (ended !== null) return { longest: before, faults: [ended] };
  const lines = [...usage.stdout.matchAll(LOCK_LINE)];
  if (lines.length === 0) {
    return {
      longest: before,
      faults: [
        fault("nothing-looked-at", `${usage.typed}: no lock's times in what it printed`, null),
      ],
    };
  }
  const most = (name: "wait" | "hold", had: LockMs | null): LockMs =>
    Math.max(had ?? 0, ...lines.map(({ groups }) => lockMsSchema.parse(Number(groups?.[name]))));
  return {
    longest: {
      longestWaitMs: most("wait", before.longestWaitMs),
      longestHoldMs: most("hold", before.longestHoldMs),
    },
    faults: [],
  };
};
