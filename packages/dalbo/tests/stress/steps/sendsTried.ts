import type { DalboFacts } from "dalbo-facts";
import { seededRandom } from "dalbo-vitest-preset";
import { expect } from "vitest";
import type { z } from "zod";
import { type Seed, type Tries, triesSchema } from "#tests/stress/judging/daily.contract.ts";
import { eachTry, type Tried } from "#tests/stress/judging/eachTry.ts";
import {
  type Ran,
  recordsKeptSchema,
  sendsTriedSchema,
} from "#tests/stress/judging/judged.contract.ts";
import { judgeRecords, judgeSends } from "#tests/stress/judging/judged.ts";
import {
  judgeKept,
  judgeRelay,
  type Kept,
  keptBySending,
  type LongestLocks,
} from "#tests/stress/judging/rowsKept.ts";
import { type Count, wereTogether } from "#tests/stress/judging/setting.ts";
import { heldIn, type HeldRows, type Row } from "#tests/stress/running/held.ts";
import type { OneTry, StressCase, Typed } from "./stressWorld.ts";

/** How a case whose dalbos send at once makes its tries, and what each is judged by: what those cases' steps share (slice-031e). */

/** As it's written in a step, before its schema has read it. */
type Said = Typed[number];
/** Whom every message of a try is to. */
const TO = "cl-c";
export const tx = (by: Said, words: Said): Typed => [
  "sliks",
  "tx",
  words,
  "--to",
  TO,
  "--author",
  by,
];
/** Commands started in the seed's order, each up to 40 ms after the one before: so they meet at different steps. */
export const atOnce = async (
  seed: Seed,
  starts: readonly (() => Promise<readonly Ran[]>)[],
): Promise<readonly Ran[]> => {
  const random = seededRandom(seed);
  const left = [...starts];
  const running: Promise<readonly Ran[]>[] = [];
  while (left.length > 0) {
    running.push(...left.splice(random.below(left.length), 1).map((start) => start()));
    const pause = random.below(40);
    await new Promise((resolve) => {
      setTimeout(resolve, pause);
    });
  }
  const ran = await Promise.all(running);
  return ran.flat();
};

const ofType = (rows: readonly Row[], type: keyof DalboFacts): readonly Row[] =>
  rows.filter((row) => row.type === type);
const messageOf = ({ writtenByAgent: by, slikText: words, slikNumber: number }: Row) => ({
  by,
  words,
  number,
});

/** What was in the store every try starts from. */
const before = new WeakMap<StressCase, HeldRows>();
const beforeOf = async (world: StressCase): Promise<HeldRows> => {
  const known = before.get(world);
  if (known !== undefined) return known;
  const held = await heldIn(world.from, world.set);
  before.set(world, held);
  return held;
};

/** A try's rows, those it started with left out. */
const newIn = (held: HeldRows, was: HeldRows): HeldRows =>
  new Map(
    [...held].map(([store, rows]) => {
      const had = new Set((was.get(store) ?? []).map(({ id }) => id));
      return [store, rows.filter(({ id }) => !had.has(id))] as const;
    }),
  );

/** One message a try sent. */
interface Sent {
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

/** Tries of one shape: each in a store of its own, one after another. */
export const tryAll = async (
  world: StressCase,
  { tries, needs }: { readonly tries: z.input<typeof triesSchema>; readonly needs: Count },
  run: (one: OneTry, seed: Seed) => Promise<Tried>,
  locks?: () => LongestLocks,
): Promise<void> => {
  await beforeOf(world);
  const wanted: Tries = triesSchema.parse(tries);
  let most = 0;
  const one = (seed: Seed): Promise<Tried> =>
    world.inACopy(async (here) => {
      const tried = await run(here, seed);
      most = Math.max(most, here.mostTogether());
      return tried;
    });
  await world.make(
    needs,
    () => eachTry({ tries: wanted, first: world.firstSeed, atOnce: 1 }, one),
    locks,
  );
  wereTogether(most, needs);
};

export const sentBy = (by: Said, words: Said): Sent => ({ by, words });
export const txOf = ({ by, words }: Sent): Typed => tx(by, words);

/** Any fault of any try fails the case, whichever of these it's read by. */
export const noneFailed = (world: StressCase): void => {
  expect(world.said, world.said).toBe("");
};
