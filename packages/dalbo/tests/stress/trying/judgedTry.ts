import type { DalboFacts } from "dalbo-facts";
import type { Tried } from "#tests/stress/judging/eachTry.ts";
import {
  type Ran,
  recordsKeptSchema,
  sendsTriedSchema,
} from "#tests/stress/judging/judged.contract.ts";
import { judgeRecords, judgeSends } from "#tests/stress/judging/judged.ts";
import { judgeKept, judgeRelay, type Kept, keptBySending } from "#tests/stress/judging/rowsKept.ts";
import { heldIn, type HeldRows, type OneStore, type Row } from "#tests/stress/running/held.ts";
import type { OneTry, Typed } from "./oneTry.ts";
import type { StressCase } from "#tests/stress/steps/stressWorld.ts";

/** What a try of a case whose dalbos send at once is judged by, once its commands have ended (slice-031e). */

/** As it's written in a step, before its schema has read it. */
export type Said = Typed[number];
/** Whom every message of a try is to. */
export const TO = "cl-c";
const ofType = (rows: readonly Row[], type: keyof DalboFacts): readonly Row[] =>
  rows.filter((row) => row.type === type);
const messageOf = ({ writtenByAgent: by, slikText: words, slikNumber: number }: Row) => ({
  by,
  words,
  number,
});

/** What was in the store every try starts from. */
const before = new WeakMap<StressCase, HeldRows>();
export const beforeOf = async (world: StressCase): Promise<HeldRows> => {
  const known = before.get(world);
  if (known !== undefined) return known;
  const held = await heldIn(world.from, world.set);
  before.set(world, held);
  return held;
};

/** A try's rows, those it started with left out. */
const newIn = (held: HeldRows, was: HeldRows): HeldRows => {
  const since = new Map<OneStore, readonly Row[]>();
  for (const [store, rows] of held) {
    const had = new Set((was.get(store) ?? []).map(({ id }) => id));
    since.set(
      store,
      rows.filter(({ id }) => !had.has(id)),
    );
  }
  return since;
};

/** One message a try sent. */
export interface Sent {
  readonly by: Said;
  readonly words: Said;
}

/** What a try asks: the messages it sends, and what else is to be kept. */
interface Asked {
  readonly sends: readonly Sent[];
  readonly more?: readonly Kept[];
}

/**
 * All a try kept, once its commands have ended: its messages, what's kept of each and of `more`, a record of every
 * command, and every row the same in every store.
 */
export const judged = async (
  world: StressCase,
  { folder, relayKept }: OneTry,
  ran: readonly Ran[],
  { sends, more }: Asked,
): Promise<Tried> => {
  const was = await beforeOf(world);
  const held = await heldIn(folder, world.set);
  const added = newIn(held, was);
  const [first = []] = was.values();
  const stores = [...added].map(([store, rows]) => ({ store, rows }));
  const messages = sendsTriedSchema.parse({
    ran,
    asked: sends,
    before: ofType(first, "slikWritten").map((row) => messageOf(row)),
    held: stores.map(({ store, rows }) => ({
      store,
      has: ofType(rows, "slikWritten").map((row) => messageOf(row)),
    })),
  });
  const records = recordsKeptSchema.parse({
    run: ran.length,
    kept: stores.map(({ store, rows }) => ({ store, records: ofType(rows, "commandRan").length })),
  });
  const asked = [
    ...sends.flatMap(({ by, words }) => keptBySending(by, words, TO)),
    ...(more ?? []),
  ];
  return {
    ran,
    faults: [
      ...judgeSends(messages),
      ...judgeKept({ was: first, added, asked }),
      ...judgeRecords(records),
      ...judgeRelay(relayKept()),
    ],
  };
};
