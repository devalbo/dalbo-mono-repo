import { expect } from "vitest";
import type { z } from "zod";
import { type Seed, triesSchema } from "#tests/stress/judging/daily.contract.ts";
import { eachTry, type Tried } from "#tests/stress/judging/eachTry.ts";
import type { LongestLocks } from "#tests/stress/judging/rowsKept.ts";
import { type Count, wereTogether } from "#tests/stress/judging/setting.ts";
import { beforeOf, type Said, type Sent, TO } from "#tests/stress/trying/judgedTry.ts";
import type { OneTry, Typed } from "#tests/stress/trying/oneTry.ts";
import type { StressCase } from "./stressWorld.ts";

/** How a case whose dalbos send at once makes its tries: what those cases' steps share (slice-031e). */

export const tx = (by: Said, words: Said): Typed => [
  "sliks",
  "tx",
  words,
  "--to",
  TO,
  "--author",
  by,
];
/** How many tries a case makes, and how many dalbos each needs at once. */
interface Shape {
  readonly tries: z.input<typeof triesSchema>;
  readonly needs: Count;
}
/** Tries of one shape: each in a store of its own, one after another. */
export const tryAll = async (
  world: StressCase,
  { tries, needs }: Shape,
  run: (one: OneTry, seed: Seed) => Promise<Tried>,
  locks?: () => LongestLocks,
): Promise<void> => {
  await beforeOf(world);
  const wanted = triesSchema.parse(tries);
  const together: Count[] = [0];
  const one = (seed: Seed): Promise<Tried> =>
    world.inACopy(async (here) => {
      const tried = await run(here, seed);
      together.push(here.mostTogether());
      return tried;
    });
  await world.make(
    needs,
    () => eachTry({ tries: wanted, first: world.firstSeed, atOnce: 1 }, one),
    locks,
  );
  wereTogether(Math.max(...together), needs);
};

export const sentBy = (by: Said, words: Said): Sent => ({ by, words });
export const txOf = ({ by, words }: Sent): Typed => tx(by, words);

/** Any fault of any try fails the case, whichever of these it's read by. */
export const noneFailed = (world: StressCase): void => {
  expect(world.said, world.said).toBe("");
};
