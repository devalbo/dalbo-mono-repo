import {
  failedTriesSchema,
  type Seed,
  seedSchema,
  type StressRow,
  type Tries,
} from "./daily.contract.ts";
import type { Ran, TryFault } from "./judged.contract.ts";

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

/**
 * Each try made, even after one has failed, `atOnce` at a time: the first has the seed `first`, and each after it one
 * more. One that throws stops the rest: it's the test that's broken, and not a try that failed.
 */
export const eachTry = async (
  {
    tries,
    first,
    atOnce,
  }: { readonly tries: Tries; readonly first: Seed; readonly atOnce: number },
  run: (seed: Seed) => Promise<Tried>,
): Promise<Outcome> => {
  const failures: Failure[] = [];
  let next = 0;
  const working = async (): Promise<void> => {
    while (next < tries) {
      const seed = seedSchema.parse(first + next);
      next += 1;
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

const indented = (text: string): string =>
  text
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => `    ${line}\n`)
    .join("");

/** What a failed case prints: the first try that failed, whole, and the line that runs it again. */
export const saidOf = (
  id: StressRow["case"],
  set: StressRow["storeSet"],
  { tries, failures }: Outcome,
): string => {
  const [first] = failures;
  if (first === undefined) return "";
  const faults = first.faults.map(
    ({ is, store, what }) => `  ${is}${store === null ? "" : ` in ${store}`}: ${what}\n`,
  );
  const ran = first.ran.map(
    ({ typed, exit, pastItsBound, stdout, stderr }) =>
      `  ${typed}: ${pastItsBound ? "killed at its bound" : exit === null ? "ended by a signal" : `exit ${exit}`}\n${indented(stdout + stderr)}`,
  );
  return `${id} on ${set}: ${failures.length} of ${tries} tries failed, the first at seed ${first.seed}
${faults.join("")}${ran.join("")}  again: DALBO_SEED=${first.seed} pnpm stress --tagsFilter test-id:${id} --project stress-on-${set}${set === "all-together" ? "" : "-store"}`;
};
