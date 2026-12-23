import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { HeldRows, Row } from "../running/held.ts";
import type { Ran, TryFault } from "./judged.contract.ts";
import { allAlike, fault, twice, wrongWith } from "./judged.ts";

/**
 * What says whether a try kept all it wrote, beside its messages (slice-031e): each address, label and seen mark it asked
 * for is there once, nothing else of those kinds is, and every row of every kind is the same in every store.
 */

/** An address, a label or a seen mark, in a reader's words: `cl-d labels cl-a/1 accepted`. */
const keptSchema = defaultBranded("KeptWords", z.string().min(1)).schema();
export type Kept = Inferred<typeof keptSchema>;

/** A message a try sent, by what it says; one sent before has a number the try knows: `cl-a/1`. */
const sentIn = (by: unknown, words: unknown): string => `${String(by)}'s "${String(words)}"`;

/** What sending `words` keeps beside the message: whom it's to, and that it's a request, as dalbo labels one unasked. */
export const keptBySending = (by: string, words: string, to: string): readonly Kept[] => [
  keptSchema.parse(`${sentIn(by, words)} is to ${to}`),
  keptSchema.parse(`${by} labels ${sentIn(by, words)} request`),
];
export const keptByLabelling = (by: string, message: string, label: string): Kept =>
  keptSchema.parse(`${by} labels ${message} ${label}`);
export const keptByPolling = (by: string, message: string): Kept =>
  keptSchema.parse(`${by} saw ${message}`);

const messagesIn = (rows: readonly Row[]): readonly Row[] =>
  rows.filter(({ type }) => type === "slikWritten");
/** A message's name by its ID: its number for one sent before the try, and its words for one of the try's own. */
const namesIn = (was: readonly Row[], rows: readonly Row[]): ReadonlyMap<unknown, string> => {
  return new Map([
    ...messagesIn(rows).map(
      (row) => [row.id, sentIn(row["writtenByAgent"], row["slikText"])] as const,
    ),
    ...messagesIn(was).map(
      (row) => [row.id, `${String(row["writtenByAgent"])}/${String(row["slikNumber"])}`] as const,
    ),
  ]);
};

const wordsOf = (row: Row, names: ReadonlyMap<unknown, string>): readonly string[] => {
  const about = (id: unknown): string => names.get(id) ?? "a message that isn't there";
  switch (row.type) {
    case "slikAddressedTo":
      return [`${about(row["slikId"])} is to ${String(row["toAgent"])}`];
    case "rowLabelled":
      return [`${String(row["author"])} labels ${about(row["aboutId"])} ${String(row["label"])}`];
    case "slikSeen":
      return [`${String(row["seenByAgent"])} saw ${about(row["slikId"])}`];
    default:
      return [];
  }
};

/** A row as the same text whatever the order a store gives its fields in. */
const textOf = (row: Row): string => JSON.stringify(row, Object.keys(row).toSorted());

/** Each kind whose rows aren't the same in every store. */
const differing = (added: HeldRows): readonly string[] => {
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
export const judgeKept = ({
  was,
  added,
  asked,
}: {
  readonly was: readonly Row[];
  readonly added: HeldRows;
  readonly asked: readonly Kept[];
}): readonly TryFault[] => {
  const wanted: readonly string[] = asked;
  return [
    ...(added.size === 0 || asked.length === 0
      ? [fault("nothing-looked-at", "no store, or nothing asked to be kept")]
      : []),
    ...[...added].flatMap(([store, rows]) => {
      const names = namesIn(was, rows);
      const there = rows.flatMap((row) => wordsOf(row, names));
      return [
        ...wanted.filter((one) => !there.includes(one)).map((one) => fault("lost", one, store)),
        ...twice(there).map((one) => fault("kept-twice", one, store)),
        ...there.filter((one) => !wanted.includes(one)).map((one) => fault("not-sent", one, store)),
      ];
    }),
    ...differing(added).map((kind) => fault("stores-differ", `their ${kind} rows`)),
  ];
};

/** A relay that kept nothing had nothing synced with it, so the try was one with no relay. Null where the case has none. */
export const judgeRelay = (kept: number | null): readonly TryFault[] =>
  kept === 0 ? [fault("nothing-looked-at", "the relay kept no message")] : [];

/** That a try's dalbos were running together: `most` is the most there were at any moment. */
export const judgeTogether = (most: number, needs: number): readonly TryFault[] =>
  most === needs
    ? []
    : [fault("nothing-looked-at", `${most} dalbos were at the store together, and not ${needs}`)];

/** `usage --locks`' columns, a line a command and a lock: the longest wait, and the longest hold. */
const LOCK_LINE = /\d+ ms\s+(?<wait>\d+) ms\s+\d+ ms\s+(?<hold>\d+) ms$/gmu;
export interface LongestLocks {
  readonly longestWaitMs: number | null;
  readonly longestHoldMs: number | null;
}

/**
 * The longest any lock was waited for and held, `before` counted in, from what `usage --locks` printed. It's the first
 * command after the others, so where the stores differ it's the one refused; and a line read nowhere is a fault, not 0 ms.
 */
export const locksRead = (
  usage: Ran,
  before: LongestLocks,
): { readonly longest: LongestLocks; readonly faults: readonly TryFault[] } => {
  const ended = wrongWith(usage);
  if (ended !== null) return { longest: before, faults: [ended] };
  const lines = [...usage.stdout.matchAll(LOCK_LINE)];
  if (lines.length === 0) {
    return {
      longest: before,
      faults: [fault("nothing-looked-at", `${usage.typed}: no lock's times in what it printed`)],
    };
  }
  const most = (name: string, had: number | null): number =>
    Math.max(had ?? 0, ...lines.map(({ groups }) => Number(groups?.[name])));
  return {
    longest: {
      longestWaitMs: most("wait", before.longestWaitMs),
      longestHoldMs: most("hold", before.longestHoldMs),
    },
    faults: [],
  };
};
