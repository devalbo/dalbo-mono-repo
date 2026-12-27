import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileTextSchema } from "dalbo-facts";
import { Given, Then, When } from "quickpickle";
import { whileBusy } from "#tests/stress/full/busy.ts";
import { filled } from "#tests/stress/full/filled.ts";
import { keptByPolling, locksRead, type LongestLocks } from "#tests/stress/judging/rowsKept.ts";
import { type Count, fullStoreIn } from "#tests/stress/judging/setting.ts";
import { atOnce, judged, noneFailed, sentBy, tryAll, txOf } from "./sendsTried.ts";
import type { StressCase } from "./stressWorld.ts";

/** STRESS-06's steps (slice-033c, Design 15): a store as full as a repo's gets, on a busy computer. */

const SETTING = join(import.meta.dirname, "..", "stress.json");
const setting = () => fullStoreIn(fileTextSchema.parse(readFileSync(SETTING, "utf8")));

/** Who sent what the polls mark. */
const EARLIER = "cl-a";
const named = (what: "p" | "s", many: Count) =>
  Array.from({ length: many }, (_, at) => `cl-${what}${at + 1}`);
/** Half of them poll, and the rest send. */
const pollersOf = ({ atOnce: many }: StressCase) => named("p", Math.floor(many / 2));
const sendersOf = ({ atOnce: many }: StressCase) => named("s", Math.ceil(many / 2));

Given(
  "a store as full as the setting says, and a message to each who'll poll",
  (world: StressCase) =>
    world.startFrom(
      [["sliks", "tx", "before", "--to", pollersOf(world).join(","), "--author", EARLIER]],
      (folder) =>
        filled(folder, setting().rows, async () => {
          await world.context.annotate("some more rows kept");
        }),
    ),
);

When(
  "half of them poll and half send, all at once on a busy computer, as many times as the setting",
  (world: StressCase) => {
    const locks: LongestLocks[] = [];
    const longest = () => locks.at(-1) ?? { longestWaitMs: null, longestHoldMs: null };
    const pollers = pollersOf(world);
    const sends = sendersOf(world).map((by) => sentBy(by, `from ${by}`));
    const more = pollers.map((by) => keptByPolling(by, `${EARLIER}/1`));
    return whileBusy(() =>
      tryAll(
        world,
        { tries: setting().tries, needs: world.atOnce },
        async (one, seed) => {
          const ran = await atOnce(
            seed,
            [
              ...pollers.map((by) => ["poll", by, "--author", by]),
              ...sends.map((sent) => txOf(sent)),
            ].map((args) => async () => [await one.run(args)]),
          );
          const tried = await judged(world, one, ran, { sends, more });
          const usage = await one.run(["usage", "--locks", "--author", EARLIER]);
          const read = locksRead(usage, longest());
          locks.push(read.longest);
          return { ran: [...tried.ran, usage], faults: [...tried.faults, ...read.faults] };
        },
        longest,
      ),
    );
  },
);

Then("each time every message is there once, and nobody is refused", noneFailed);
