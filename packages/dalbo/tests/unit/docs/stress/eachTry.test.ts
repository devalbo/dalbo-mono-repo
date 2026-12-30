import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import {
  type Seed,
  seedSchema,
  stressIdSchema,
  triesSchema,
} from "#tests/stress/judging/daily.contract.ts";
import {
  countsOf,
  eachTry,
  saidOf,
  stressProjectSchema,
  type Tried,
} from "#tests/stress/judging/eachTry.ts";
import {
  ranSchema,
  recordsKeptSchema,
  tryFaultSchema,
} from "#tests/stress/judging/judged.contract.ts";
import { judgeRecords, judgeWasKilled } from "#tests/stress/judging/judged.ts";
import type { Count } from "#tests/stress/judging/setting.ts";
import type { OneStore } from "#tests/stress/running/held.ts";

/** A stress case's tries, a seed each, and what a failed one prints (slice-031e). */

const RIGHT: Tried = { ran: [], faults: [] };
type RanOver = Partial<Readonly<z.input<typeof ranSchema>>>;
const ran = (over: RanOver) =>
  ranSchema.parse({ typed: "a", exit: 0, pastItsBound: false, stdout: "", stderr: "", ...over });
const failedAs = (over: RanOver): Tried => ({
  ran: [
    ran({
      typed: "pnpm dalbo sliks tx one",
      exit: 2,
      stdout: "on stdout\n",
      stderr: "on stderr\n",
    }),
    ran({ typed: "pnpm dalbo sliks tx two", ...over }),
  ],
  faults: [tryFaultSchema.parse({ is: "lost", store: "evolu", what: "cl-b: one" })],
});
const failed = () => failedAs({});
type Run = (seed: Seed) => Tried;
const tryingAtOnce = (atOnce: Count, tries: Count, first: Count, run: Run) =>
  eachTry({ tries: triesSchema.parse(tries), first: seedSchema.parse(first), atOnce }, (seed) =>
    Promise.resolve(run(seed)),
  );

const trying = (tries: Count, first: Count, run: Run) => tryingAtOnce(1, tries, first, run);
const failingAt =
  (...seeds: readonly Count[]): Run =>
  (seed) =>
    seeds.includes(seed) ? failed() : RIGHT;

/** Each try's end, in order, from seed 1. */
const fromOne =
  (ends: readonly Promise<Tried>[]) =>
  (seed: Seed): Promise<Tried> =>
    ends[seed - 1] ?? Promise.resolve(RIGHT);

describe("a case's tries", () => {
  it.each([1, 3])("have a seed each, one more than the last, %i at a time", async (atOnce) => {
    // Arrange
    const seeds: Seed[] = [];
    const note = (seed: Seed) => {
      seeds.push(seed);
      return RIGHT;
    };

    // Act
    const outcome = await tryingAtOnce(atOnce, 5, 17, note);

    // Assert
    expect(seeds.toSorted((a, b) => a - b)).toStrictEqual([17, 18, 19, 20, 21]);
    expect(countsOf(outcome)).toStrictEqual({ failed: 0, firstFailedSeed: null });
  });

  it("are all made, though one fails, and the first that failed is the lowest seed", async () => {
    // Arrange
    const run = vi.fn<Run>(failingAt(2, 4));

    // Act
    const outcome = await trying(5, 1, run);

    // Assert
    expect(run).toHaveBeenCalledTimes(5);
    expect(countsOf(outcome)).toStrictEqual({ failed: 2, firstFailedSeed: 2 });
  });

  it("have the lowest seed first where a later one failed before it", async () => {
    // Arrange
    const first = Promise.withResolvers<Tried>();
    const second = Promise.resolve(failed()).finally(() => {
      setImmediate(() => {
        first.resolve(failed());
      });
    });
    const both = { tries: triesSchema.parse(2), first: seedSchema.parse(1), atOnce: 2 };

    // Act
    const outcome = await eachTry(both, fromOne([first.promise, second]));

    // Assert
    expect(outcome.failures.map(({ seed }) => seed)).toStrictEqual([1, 2]);
  });
});

const STRESS_01 = stressIdSchema.parse("STRESS-01");
const ON_ALL = stressProjectSchema.parse("stress-on-all-together");
const ON_EVOLU = stressProjectSchema.parse("stress-on-evolu-store");
const allButTheSecond = (seed: Seed) => (seed === 2 ? RIGHT : failed());
describe("what a case prints", () => {
  it("is nothing where no try failed", async () => {
    // Arrange
    const outcome = await trying(3, 1, () => RIGHT);

    // Act, Assert
    expect(saidOf(STRESS_01, "evolu", ON_EVOLU, outcome)).toBe("");
  });

  it("is how many failed, the first one's faults and commands, and the line that begins with it", async () => {
    // Arrange
    const outcome = await trying(20, 1, failingAt(17));

    // Act, Assert
    expect(saidOf(STRESS_01, "evolu", ON_EVOLU, outcome)).toBe(
      `STRESS-01 on evolu: 1 of 20 tries failed, the first at seed 17
  lost in evolu: cl-b: one
  pnpm dalbo sliks tx one: exit 2
    on stdout
    on stderr
  pnpm dalbo sliks tx two: exit 0
  again: DALBO_SEED=17 pnpm stress --tagsFilter test-id:STRESS-01 --project stress-on-evolu-store`,
    );
  });
});

describe("what a case prints of its other tries and its commands", () => {
  it("is each other failed try's faults too, by its seed, so none hides behind the first", async () => {
    // Arrange
    const outcome = await trying(5, 1, allButTheSecond);

    // Act
    const said = saidOf(STRESS_01, "evolu", ON_EVOLU, outcome);

    // Assert
    expect(said.match(/^ {2}seed .*$/gmu)).toStrictEqual([
      "  seed 3: lost in evolu: cl-b: one",
      "  seed 4: lost in evolu: cl-b: one",
      "  seed 5: lost in evolu: cl-b: one",
    ]);
  });

  it("says of a command that it was ended by a signal, or killed at its bound", async () => {
    // Arrange
    const signalled = await trying(1, 1, () => failedAs({ exit: null }));

    // Act, Assert
    expect(saidOf(STRESS_01, "all-together", ON_ALL, signalled)).toMatch(
      /tx two: ended by a signal\n.*--project stress-on-all-together$/u,
    );

    // Arrange
    const hung = await trying(1, 1, () => failedAs({ exit: null, pastItsBound: true }));

    // Act, Assert
    expect(saidOf(STRESS_01, "sqlite", ON_EVOLU, hung)).toContain("tx two: killed at its bound");
  });
});

/** The faults in what each store kept of five commands. */
const faultsIn = (kept: Partial<Readonly<Record<OneStore, Count>>>) =>
  judgeRecords(
    recordsKeptSchema.parse({
      run: 5,
      kept: Object.entries(kept).map(([store, records]) => ({ store, records })),
    }),
  ).map(({ is, store }) => (store === null ? is : `${is} in ${store}`));

describe("the commands' records", () => {
  it("are right with one a command, in every store", () => {
    // Act, Assert
    expect(faultsIn({ sqlite: 5, evolu: 5 })).toStrictEqual([]);
  });
  it("fail a try with one lost, or one too many, or no store looked at", () => {
    // Act, Assert
    expect(faultsIn({ sqlite: 5, evolu: 4 })).toStrictEqual(["record-lost in evolu"]);
    expect(faultsIn({ sqlite: 6 })).toStrictEqual(["record-lost in sqlite"]);
    expect(faultsIn({})).toStrictEqual(["nothing-looked-at"]);
  });
});

describe("a writer meant to be killed", () => {
  it("fails its try where it wasn't", () => {
    // Act, Assert
    expect(judgeWasKilled(ran({ exit: null }))).toStrictEqual([]);
    expect(judgeWasKilled(ran({ exit: 0 })).map(({ is }) => is)).toStrictEqual(["not-killed"]);

    // Act
    const hung = judgeWasKilled(ran({ exit: null, pastItsBound: true }));

    // Assert
    expect(hung.map(({ is }) => is)).toStrictEqual(["not-killed"]);
  });
});
