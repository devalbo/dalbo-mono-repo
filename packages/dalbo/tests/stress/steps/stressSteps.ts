import { Before, Given, setWorldConstructor, Then, When } from "quickpickle";
import { seededRandom } from "dalbo-vitest-preset";
import { expect } from "vitest";
import type { FilePath } from "dalbo-facts";
import { type Seed, type Tries, triesSchema } from "../judging/daily.contract.ts";
import { eachTry, type Tried } from "../judging/eachTry.ts";
import { heldIn, type HeldRows, type Row } from "../running/held.ts";
import { type Ran, recordsKeptSchema, sendsTriedSchema } from "../judging/judged.contract.ts";
import { judgeRecords, judgeSends } from "../judging/judged.ts";
import { type Locks, type OneTry, StressCase } from "./stressWorld.ts";

/** The steps of the cases that send at once (docs/dalbo/features/stress/; slice-031e). The killed writer's are its own. */

setWorldConstructor(StressCase);

Before((world: StressCase) => {
  if (world.tagsMatch(["@store-setup:with-evolu"]) !== null && !world.hasEvolu)
    world.context.skip();
  return Promise.resolve();
});

const tx = (by: string, words: string): readonly string[] => [
  "sliks",
  "tx",
  words,
  "--to",
  "cl-c",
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
const newIn = (held: HeldRows, was: HeldRows) =>
  [...held].map(([store, rows]) => {
    const had = new Set((was.get(store) ?? []).map(({ id }) => id));
    return { store, rows: rows.filter(({ id }) => !had.has(id)) };
  });

/** Every message sent, by the lines that sent them. */
const askedBy = (sends: readonly (readonly string[])[]) =>
  sends.map((args) => ({ by: args.at(-1), words: args[2] }));

const judged = async (
  world: StressCase,
  folder: FilePath,
  ran: readonly Ran[],
  sends: readonly (readonly string[])[],
): Promise<{ readonly tried: Tried; readonly added: ReturnType<typeof newIn> }> => {
  const was = await beforeOf(world);
  const added = newIn(await heldIn(folder, world.set), was);
  const [first = []] = was.values();
  const faults = judgeSends(
    sendsTriedSchema.parse({
      ran,
      asked: askedBy(sends),
      before: ofType(first, "slikWritten").map((row) => messageOf(row)),
      held: added.map(({ store, rows }) => ({
        store,
        has: ofType(rows, "slikWritten").map((row) => messageOf(row)),
      })),
    }),
  );
  return { tried: { ran, faults }, added };
};

/** Tries of one shape: each in a store of its own, one after another. */
const tryAll = async (
  world: StressCase,
  tries: number,
  run: (one: OneTry, seed: Seed) => Promise<Tried>,
  locks?: () => Locks,
): Promise<void> => {
  await beforeOf(world);
  const wanted: Tries = triesSchema.parse(tries);
  await world.make(
    () =>
      eachTry({ tries: wanted, first: world.firstSeed, atOnce: 1 }, (seed) =>
        world.inACopy((one) => run(one, seed)),
      ),
    locks,
  );
};

When("it sends two messages at once, {int} times", (world: StressCase, tries: number) => {
  const sends = [tx(SENDER, "one"), tx(SENDER, "two")];
  return tryAll(world, tries, async ({ folder, run }, seed) => {
    const ran = await atOnce(
      seed,
      sends.map((args) => async () => [await run(args)]),
    );
    return (await judged(world, folder, ran, sends)).tried;
  });
});

const READS = ["slices", "sliks", "status"].map((read) => [read, "--author", SENDER]);

When("it sends a message beside three reads, {int} times", (world: StressCase, tries: number) => {
  const send = tx(SENDER, "one");
  // A read's record is kept at its author's next write.
  const after = tx(SENDER, "after");
  return tryAll(world, tries, async ({ folder, run }, seed) => {
    const together = await atOnce(
      seed,
      [send, ...READS].map((args) => async () => [await run(args)]),
    );
    const ran = [...together, await run(after)];
    const { tried, added } = await judged(world, folder, ran, [send, after]);
    const kept = added.map(({ store, rows }) => ({
      store,
      records: ofType(rows, "commandRan").length,
    }));
    const lost = judgeRecords(recordsKeptSchema.parse({ run: ran.length, kept }));
    return { ran, faults: [...tried.faults, ...lost] };
  });
});

// Asked of all five, it's a message to each, numbered in this order.
const FIVE = ["cl-d", "cl-e", "cl-f", "cl-g", "cl-h"];
Given("five authors, each with a message to answer", (world: StressCase) =>
  world.startFrom([
    ["sliks", "tx", "before", "--to", FIVE.join(","), "--asks", "--author", EARLIER],
    ...FIVE.map((author) => tx(author, "before")),
  ]),
);

/** `usage --locks`' columns, a line a command and a lock: the longest wait, and the longest hold. */
const LOCK_LINE = /\d+ ms\s+(?<wait>\d+) ms\s+\d+ ms\s+(?<hold>\d+) ms$/gmu;

When(
  "each sends, labels and polls, all five at once, {int} times",
  (world: StressCase, tries: number) => {
    const longest = { longestWaitMs: 0, longestHoldMs: 0 };
    const sends = FIVE.map((author) => tx(author, `from ${author}`));
    return tryAll(
      world,
      tries,
      async ({ folder, run }, seed) => {
        const works = FIVE.map((author, at) => async () => [
          await run(tx(author, `from ${author}`)),
          await run(["label", `${EARLIER}/${at + 1}`, "accepted", "--author", author]),
          await run(["poll", author, "--author", author]),
        ]);
        const ran = await atOnce(seed, works);
        const { tried } = await judged(world, folder, ran, sends);
        const { stdout } = await run(["usage", "--locks", "--author", EARLIER]);
        for (const { groups } of stdout.matchAll(LOCK_LINE)) {
          longest.longestWaitMs = Math.max(longest.longestWaitMs, Number(groups?.["wait"]));
          longest.longestHoldMs = Math.max(longest.longestHoldMs, Number(groups?.["hold"]));
        }
        return tried;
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
