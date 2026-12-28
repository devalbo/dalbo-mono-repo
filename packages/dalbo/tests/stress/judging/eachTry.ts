import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import {
  failedTriesSchema,
  type Seed,
  seedSchema,
  type StressRow,
  type Tries,
} from "./daily.contract.ts";
import type { Ran, TryFault } from "./judged.contract.ts";
import type { Count } from "./setting.ts";

/** Every try of a case, a seed each, and what's printed where one failed (slice-031e). */

/** How one try went: each of its commands, in the order they were started, and what was wrong. */
export interface Tried {
  readonly ran: readonly Ran[];
  readonly faults: readonly TryFault[];
}
export interface Failure extends Tried {
  readonly seed: Seed;
}
export interface Outcome {
  readonly tries: Tries;
  readonly failures: readonly Failure[];
}

/** How many tries, the first one's seed, and how many go at a time. */
interface Trying {
  readonly tries: Tries;
  readonly first: Seed;
  readonly atOnce: Count;
}

/**
 * Each try made, even after one has failed, `atOnce` at a time: the first has the seed `first`, and each after it one
 * more. One that throws stops the rest: it's the test that's broken, and not a try that failed.
 */
export const eachTry = async (
  { tries, first, atOnce }: Trying,
  run: (seed: Seed) => Promise<Tried>,
): Promise<Outcome> => {
  const failures: Failure[] = [];
  const seeds = Array.from({ length: tries }, (_, at) => seedSchema.parse(first + at)).values();
  // Each worker takes the next seed nobody has: one iterator, shared.
  const working = async (): Promise<void> => {
    for (const seed of seeds) {
      const tried = await run(seed);
      if (tried.faults.length > 0) failures.push({ seed, ...tried });
    }
  };
  await Promise.all(Array.from({ length: atOnce }, working));
  return { tries, failures: failures.toSorted((a, b) => a.seed - b.seed) };
};

export const countsOf = ({ failures }: Outcome): Pick<StressRow, "failed" | "firstFailedSeed"> => ({
  failed: failedTriesSchema.parse(failures.length),
  firstFailedSeed: failures[0]?.seed ?? null,
});

const indented = ({ stdout, stderr }: Pick<Ran, "stdout" | "stderr">) =>
  `${stdout}${stderr}`
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => `    ${line}\n`)
    .join("");

/** The Vitest project a case ran in, a store set's: `stress-on-evolu-store`. */
export const stressProjectSchema = defaultBranded(
  "StressProject",
  z.string().regex(/^stress-on-[a-z-]+$/u),
).schema();

/** What was wrong with a try, a line each, but for what a command printed after its first line. */
const faultsOf = ({ seed, faults }: Failure): ShownWords =>
  shownWords(
    faults
      .map(({ is, store, what }) => {
        const [line] = what.split("\n");
        return `  seed ${seed}: ${is}${store === null ? "" : ` in ${store}`}: ${line}\n`;
      })
      .join(""),
  );

/** How a command ended, as a failed case prints it. */
const endOf = ({ exit, pastItsBound }: Ran): ShownWords => {
  if (pastItsBound) return shownWords("killed at its bound");
  return shownWords(exit === null ? "ended by a signal" : `exit ${exit}`);
};

/** What a failed case prints: the first try that failed, whole; what was wrong with each other; and the line that runs the first again. */
export const saidOf = (
  id: StressRow["case"],
  set: StressRow["storeSet"],
  project: Inferred<typeof stressProjectSchema>,
  { tries, failures }: Outcome,
): ShownWords => {
  const [first, ...others] = failures;
  if (first === undefined) return shownWords("");
  const faults = first.faults.map(
    ({ is, store, what }) => `  ${is}${store === null ? "" : ` in ${store}`}: ${what}\n`,
  );
  const ran = first.ran.map((one) => `  ${one.typed}: ${endOf(one)}\n${indented(one)}`);
  return shownWords(`${id} on ${set}: ${failures.length} of ${tries} tries failed, the first at seed ${first.seed}
${faults.join("")}${ran.join("")}${others.map((each) => faultsOf(each)).join("")}  again: DALBO_SEED=${first.seed} pnpm stress --tagsFilter test-id:${id} --project ${project}`);
};
