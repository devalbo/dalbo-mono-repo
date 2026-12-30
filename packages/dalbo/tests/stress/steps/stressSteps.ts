import { Before, Given, setWorldConstructor, Then, When } from "quickpickle";
import {
  keptByLabelling,
  keptByPolling,
  locksRead,
  type LongestLocks,
} from "#tests/stress/judging/rowsKept.ts";
import type { Count } from "#tests/stress/judging/setting.ts";
import { atOnce } from "#tests/stress/trying/atOnce.ts";
import { judged } from "#tests/stress/trying/judgedTry.ts";
import type { Typed } from "#tests/stress/trying/oneTry.ts";
import { noneFailed, sentBy, tryAll, tx, txOf } from "./sendsTried.ts";
import { StressCase } from "./stressWorld.ts";

/** The steps of the cases that send at once (docs/dalbo/features/stress/; slice-031e). The killed writer's are its own. */

setWorldConstructor(StressCase);

Before((world: StressCase) => {
  if (world.tagsMatch(["@store-setup:with-evolu"]) !== null && !world.hasEvolu)
    world.context.skip();
  return Promise.resolve();
});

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

When("it sends two messages at once, {int} times", (world: StressCase, tries: Count) => {
  const sends = [sentBy(SENDER, "one"), sentBy(SENDER, "two")];
  const needs = sends.length;
  return tryAll(world, { tries, needs }, async (one, seed) => {
    const ran = await atOnce(
      seed,
      sends.map((sent) => async () => {
        const sentNow = await one.run(txOf(sent));
        return [sentNow];
      }),
    );
    return judged(world, one, ran, { sends });
  });
});

const READS = ["slices", "sliks", "status"].map((read) => [read, "--author", SENDER]);

When("it sends a message beside three reads, {int} times", (world: StressCase, tries: Count) => {
  const send = sentBy(SENDER, "one");
  // A read's record is kept at its author's next write.
  const after = sentBy(SENDER, "after");
  const needs = 1 + READS.length;
  return tryAll(world, { tries, needs }, async (one, seed) => {
    const together = await atOnce(
      seed,
      [txOf(send), ...READS].map((args) => async () => {
        const done = await one.run(args);
        return [done];
      }),
    );
    const last = await one.run(txOf(after));
    const ran = [...together, last];
    return judged(world, one, ran, { sends: [send, after] });
  });
});

/** As many authors as the setting, each with its message to answer: asked of all, it's one each, numbered in this order. */
const authorsOf = ({ atOnce: many }: StressCase) =>
  Array.from({ length: many }, (_, at) => ({
    sent: sentBy(`cl-w${at + 1}`, `from cl-w${at + 1}`),
    answers: `${EARLIER}/${at + 1}`,
  }));
const byOf = (world: StressCase): Typed => authorsOf(world).map(({ sent }) => sent.by);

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
  (world: StressCase, tries: Count) => {
    const locks: LongestLocks[] = [];
    const longest = () => locks.at(-1) ?? { longestWaitMs: null, longestHoldMs: null };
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
        const works = authors.map(({ sent, answers }) => async () => {
          const ran = await one.run(txOf(sent));
          const labelled = await one.run(["label", answers, "accepted", "--author", sent.by]);
          const polled = await one.run(["poll", sent.by, "--author", sent.by]);
          return [ran, labelled, polled];
        });
        const together = await atOnce(seed, works);
        const tried = await judged(world, one, together, { sends, more });
        const usage = await one.run(["usage", "--locks", "--author", EARLIER]);
        const read = locksRead(usage, longest());
        locks.push(read.longest);
        return { ran: [...tried.ran, usage], faults: [...tried.faults, ...read.faults] };
      },
      longest,
    );
  },
);

/** Each says what a try is judged by, and every try is judged by all of it. */
Then(
  /^each time (?:both are kept, each with a number of its own|all four exit 0 and say nothing on stderr|every command's record is kept|every message is there once, (?:with a number of its own|and nobody is refused)|nobody is refused)$/u,
  noneFailed,
);
