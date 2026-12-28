import { readFileSync } from "node:fs";
import { fileTextSchema } from "dalbo-facts";
import { Given, When } from "quickpickle";
import { whileBusy } from "#tests/stress/full/busy.ts";
import { filled } from "#tests/stress/full/filled.ts";
import {
  judgeHolds,
  judgePages,
  storesLocks,
  TIMED,
  untimed,
} from "#tests/stress/judging/holds.ts";
import { keptByPolling, locksRead, type LongestLocks } from "#tests/stress/judging/rowsKept.ts";
import { type Count, fullStoreIn } from "#tests/stress/judging/setting.ts";
import { atOnce, judged, sentBy, tryAll, txOf } from "./sendsTried.ts";
import type { OneTry, StressCase } from "./stressWorld.ts";

/** STRESS-06's steps (slice-033c, Design 15): a store as full as a repo's gets, on a busy computer. */

const SETTING = `${import.meta.dirname}/../stress.json`;
const setting = () => fullStoreIn(fileTextSchema.parse(readFileSync(SETTING, "utf8")));

/** Who sent what the polls mark. */
const EARLIER = "cl-a";
/** Every page there, looked at and none written. */
const CHECKED = ["pages", "render", "--check", "--author", EARLIER];
const pagesChecked = async (
  world: StressCase,
  one: OneTry,
): Promise<readonly Awaited<ReturnType<OneTry["run"]>>[]> => {
  if (!world.hasPages) return [];
  const checked = await one.run(CHECKED);
  return [checked];
};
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
            ].map((args) => async () => {
              const each = await one.run(args, TIMED);
              return [each];
            }),
          );
          const timed = ran.map((each) => untimed(each));
          const each = timed.map(({ ran: plain }) => plain);
          const tried = await judged(world, one, each, { sends, more });
          const usage = await one.run(["usage", "--locks", "--author", EARLIER]);
          const read = locksRead(storesLocks(usage), longest());
          locks.push(read.longest);
          const pages = await pagesChecked(world, one);
          return {
            // As each printed it, its timings too: only a try that failed prints them.
            ran: [...ran, usage, ...pages],
            faults: [
              ...tried.faults,
              ...read.faults,
              ...judgeHolds(timed),
              ...pages.flatMap((checked) => judgePages(checked)),
            ],
          };
        },
        longest,
      ),
    );
  },
);
