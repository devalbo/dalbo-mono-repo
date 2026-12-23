import { Before, Given, setWorldConstructor, Then, When } from "quickpickle";
import { seededRandom } from "dalbo-vitest-preset";
import { expect } from "vitest";
import { type Seed, type Tries, triesSchema } from "../judging/daily.contract.ts";
import { eachTry, type Tried } from "../judging/eachTry.ts";
import { heldIn, type HeldRows, type Row } from "../running/held.ts";
import { type Ran, recordsKeptSchema, sendsTriedSchema } from "../judging/judged.contract.ts";
import { judgeRecords, judgeSends } from "../judging/judged.ts";
import {
  judgeKept,
  judgeRelay,
  type Kept,
  keptByLabelling,
  keptByPolling,
  keptBySending,
  locksRead,
  type LongestLocks,
} from "../judging/rowsKept.ts";
import { wereTogether } from "../judging/setting.ts";
import { type OneTry, StressCase } from "./stressWorld.ts";

/** The steps of the cases that send at once (docs/dalbo/features/stress/; slice-031e). The killed writer's are its own. */

setWorldConstructor(StressCase);

Before((world: StressCase) => {
  if (world.tagsMatch(["@store-setup:with-evolu"]) !== null && !world.hasEvolu)
    world.context.skip();
  return Promise.resolve();
});

/** Whom every message of a try is to. */
const TO = "cl-c";
const tx = (by: string, words: string): readonly string[] => [
  "sliks",
  "tx",
  words,
  "--to",
  TO,
  "--author",
  by,
];
/** The author whose sends are at once, and one who has sent, so the store isn't new. */
const SENDER = "cl-b";
const EARLIER = "cl-a";

Given("an author who has sent before", (world: StressCase) =>
  world.startFrom([tx(SENDER, "before")]),
);
Given("an author with no database yet", (world: StressCase) =>
  world.startFrom([tx(EARLIER, "before")]),
);
Given("a relay running", (world: StressCase) => {
  world.relayed = true;
});

/** Commands started in the seed's order, each up to 40 ms after the one before: so they meet at different steps. */
const atOnce = async (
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
  return (await Promise.all(running)).flat();
};

const ofType = (rows: readonly Row[], type: string): readonly Row[] =>
  rows.filter((row) => row.type === type);
const messageOf = (row: Row) => ({
  by: row["writtenByAgent"],
  words: row["slikText"],
  number: row["slikNumber"],
});

/** What was in the store every try starts from. */
const before = new WeakMap<StressCase, HeldRows>();
const beforeOf = async (world: StressCase): Promise<HeldRows> => {
  const held = before.get(world) ?? (await heldIn(world.from, world.set));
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
  readonly by: string;
  readonly words: string;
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
const judged = async (
  world: StressCase,
  { folder, relayKept }: OneTry,
  ran: readonly Ran[],
  { sends, more = [] }: Asked,
): Promise<Tried> => {
  const was = await beforeOf(world);
  const added = newIn(await heldIn(folder, world.set), was);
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
  const asked = [...sends.flatMap(({ by, words }) => keptBySending(by, words, TO)), ...more];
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
const tryAll = async (
  world: StressCase,
  { tries, needs }: { readonly tries: number; readonly needs: number },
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

const sentBy = (by: string, words: string): Sent => ({ by, words });
const txOf = ({ by, words }: Sent): readonly string[] => tx(by, words);

When("it sends two messages at once, {int} times", (world: StressCase, tries: number) => {
  const sends = [sentBy(SENDER, "one"), sentBy(SENDER, "two")];
  const needs = sends.length;
  return tryAll(world, { tries, needs }, async (one, seed) => {
    const ran = await atOnce(
      seed,
      sends.map((sent) => async () => [await one.run(txOf(sent))]),
    );
    return judged(world, one, ran, { sends });
  });
});

const READS = ["slices", "sliks", "status"].map((read) => [read, "--author", SENDER]);

When("it sends a message beside three reads, {int} times", (world: StressCase, tries: number) => {
  const send = sentBy(SENDER, "one");
  // A read's record is kept at its author's next write.
  const after = sentBy(SENDER, "after");
  const needs = 1 + READS.length;
  return tryAll(world, { tries, needs }, async (one, seed) => {
    const together = await atOnce(
      seed,
      [txOf(send), ...READS].map((args) => async () => [await one.run(args)]),
    );
    const ran = [...together, await one.run(txOf(after))];
    return judged(world, one, ran, { sends: [send, after] });
  });
});

/** As many authors as the setting, each with its message to answer: asked of all, it's one each, numbered in this order. */
const authorsOf = ({ atOnce: many }: StressCase) =>
  Array.from({ length: many }, (_, at) => ({
    sent: sentBy(`cl-w${at + 1}`, `from cl-w${at + 1}`),
    answers: `${EARLIER}/${at + 1}`,
  }));
const byOf = (world: StressCase): readonly string[] => authorsOf(world).map(({ sent }) => sent.by);

Given(
  "as many authors as the setting has dalbos at once, each with a message to answer",
  (world: StressCase) =>
    world.startFrom([
      ["sliks", "tx", "before", "--to", byOf(world).join(","), "--asks", "--author", EARLIER],
      ...byOf(world).map((author) => tx(author, "before")),
    ]),
);

When(
  "each sends, labels and polls, all of them at once, {int} times",
  (world: StressCase, tries: number) => {
    let longest: LongestLocks = { longestWaitMs: null, longestHoldMs: null };
    const authors = authorsOf(world);
    const needs = authors.length;
    const sends = authors.map(({ sent }) => sent);
    const more = authors.flatMap(({ sent: { by }, answers }) => [
      keptByLabelling(by, answers, "accepted"),
      keptByPolling(by, answers),
    ]);
    return tryAll(
      world,
      { tries, needs },
      async (one, seed) => {
        const works = authors.map(({ sent, answers }) => async () => [
          await one.run(txOf(sent)),
          await one.run(["label", answers, "accepted", "--author", sent.by]),
          await one.run(["poll", sent.by, "--author", sent.by]),
        ]);
        const tried = await judged(world, one, await atOnce(seed, works), { sends, more });
        const usage = await one.run(["usage", "--locks", "--author", EARLIER]);
        const read = locksRead(usage, longest);
        ({ longest } = read);
        return { ran: [...tried.ran, usage], faults: [...tried.faults, ...read.faults] };
      },
      () => longest,
    );
  },
);

/** Any fault of any try fails the case, whichever of these it's read by. */
const noneFailed = (world: StressCase): void => {
  expect(world.said, world.said).toBe("");
};
Then("each time both are kept, each with a number of its own", noneFailed);
Then("each time all four exit 0 and say nothing on stderr", noneFailed);
Then("each time every command's record is kept", noneFailed);
Then("each time every message is there once, with a number of its own", noneFailed);
Then("each time nobody is refused", noneFailed);
