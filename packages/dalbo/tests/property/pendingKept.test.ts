import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { generatedAsync, type Random, seededRandom } from "dalbo-vitest-preset";
import { agentSchema, becauseFreeTextSchema, fileTextSchema, rowIdSchema } from "dalbo-facts";
import { type PendingWorld, pendingWorld } from "#tests/helpers/locks/pending/pendingWorld.ts";
import {
  type Asked,
  type OneStore,
  runPlaceSchema,
  stopAfterSchema,
  type Went,
} from "#tests/helpers/locks/pending/pendingRuns.ts";

/**
 * P-PENDING (slice-033a's contract, case 14; cl-rv1's verification): nothing waiting is lost. By seed, two to four runs
 * at once on one store and its pending file, each keeping its line or writing its author's in, one of them stopped after
 * some operation on a file, and a view begun at some moment. Then each author writes again, and:
 *
 * - every run that ended, or whose line was once whole, is in the store, once, by its id, its measures about that id;
 * - nothing of theirs is left waiting, and a torn line stopped nobody's;
 * - the view counted every run ended before it began, and none twice, or said on stderr that it may not have;
 * - nobody was refused for a file another took;
 * - no file's name could be another's, though two of the runs have one process number, one after the other.
 *
 * Some start with a pending file `main`'s dalbo wrote before this slice, its lines with no `locks`.
 */

const CASES = 300;
const FIRST = agentSchema.parse("agent-a");
const AUTHORS = [FIRST, agentSchema.parse("agent-b")];
/** Two lines `main`'s dalbo kept at f125945f: a write still to reach Evolu, and a read in no store yet. */
const OLDER = fileTextSchema.parse(
  readFileSync(join(import.meta.dirname, "../helpers/locks/pending/olderPending.jsonl"), "utf8"),
);
const OLDER_RUNS = [
  { name: "older-write", command: "slice add" },
  { name: "older-read", command: "slices" },
];
const NOT_COUNTED =
  "dalbo: some runs were being written as this was read, so they may not be counted";
type Command = "slice add" | "slices" | "usage";
const COMMANDS: Readonly<Record<Asked["kind"], Command>> = {
  write: "slice add",
  read: "slices",
  view: "usage",
};

/**
 * The contract's names. A count in place of the UUID starts over in each process; here every run shares one, so a count
 * kept by a module would never repeat, and only its name shows it.
 */
const NAMED = /^\.(?:writing|waiting|draining)-\d+-[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/u;

const authorOf = (random: Random) => AUTHORS[random.below(AUTHORS.length)] ?? FIRST;

/** Two to four runs, one of them stopped, and a view. */
const runsOf = (random: Random): readonly Asked[] => {
  const count = 2 + random.below(3);
  const stopped = random.below(count);
  // One of them has an earlier one's process number again, as a machine gives them (the contract's case 14).
  const again = 1 + random.below(count - 1);
  const earlier = random.below(again);
  return [
    ...Array.from({ length: count }, (_, at): Asked => ({
      name: becauseFreeTextSchema.parse(`run-${String(at)}`),
      author: authorOf(random),
      kind: random.below(3) === 0 ? "read" : "write",
      stopAfter: at === stopped ? stopAfterSchema.parse(1 + random.below(12)) : null,
      sameProcessAs: at === again ? runPlaceSchema.parse(earlier) : null,
    })),
    {
      name: becauseFreeTextSchema.parse("view"),
      author: FIRST,
      kind: "view",
      stopAfter: null,
      sameProcessAs: null,
    },
  ];
};

/** How many runs of `command` a view printed. */
const countedIn = (view: Went, command: Command) => {
  const line = view.printed
    .join("\n")
    .split("\n")
    .find((each) => each.startsWith(`${command}  `));
  return Number(/^\d+/u.exec(line?.slice(command.length).trim() ?? "")?.[0] ?? 0);
};

const namesIn = (world: PendingWorld) => [
  ...world.waiting().map(({ name }) => name),
  ...world.ran().map(([, fact]) => String(fact.invokedBecause)),
];

type Name = ReturnType<typeof namesIn>[number];

/** What was once whole, wherever: from when it was first seen so. */
const seenIn = (world: PendingWorld) => {
  const seen = { runs: new Set<Name>(), measured: new Set<Name>() };
  return {
    seen,
    look: () => {
      for (const name of namesIn(world)) seen.runs.add(name);
      for (const { name, locks } of world.waiting()) if (locks) seen.measured.add(name);
    },
  };
};

/** The view's counts: every run ended before it began at the least, and at the most each that had begun. */
const expectCounted = (
  view: Went,
  before: readonly Went[],
  begun: readonly Went[],
  old: boolean,
) => {
  if (view.said.some((words) => words === NOT_COUNTED)) return;
  const kinds: readonly Asked["kind"][] = ["write", "read"];
  for (const kind of kinds) {
    const command = COMMANDS[kind];
    const older = old ? OLDER_RUNS.filter((each) => each.command === command).length : 0;
    const of = (runs: readonly Went[]) => runs.filter((each) => each.kind === kind).length + older;
    const counted = countedIn(view, command);
    expect(counted, `${command}, counted`).toBeGreaterThanOrEqual(of(before));
    expect(counted, `${command}, counted`).toBeLessThanOrEqual(of(begun));
  }
};

/** Each run in the store once, with exactly the measures it had, or none where they were never kept. */
const expectKept = (world: PendingWorld, once: ReturnType<typeof seenIn>["seen"]): void => {
  const ran = world.ran();
  const kept = ran.map(([, fact]) => String(fact.invokedBecause));
  expect(new Set(kept).size, `kept twice: ${kept.join(", ")}`).toBe(kept.length);
  const ended = world.went.filter(({ code }) => code !== null).map(({ name }) => name);
  const mustBe = [...once.runs, ...ended].filter((name) => !name.startsWith("closing"));
  expect(kept, "every run that ended, or whose line was whole").toStrictEqual(
    expect.arrayContaining(mustBe),
  );
  for (const each of world.went.filter(({ name }) => !name.startsWith("closing"))) {
    const id = ran.find(([, fact]) => fact.invokedBecause === each.name)?.[0];
    const about = world
      .measured()
      .filter(
        ({ aboutId }) => aboutId !== null && aboutId === rowIdSchema.nullable().parse(id ?? null),
      )
      .map(({ measureName, measuredValue, measureUnit }) => ({
        measureName,
        measuredValue,
        measureUnit,
      }));
    const whole = each.code !== null || once.measured.has(each.name);
    if (whole || about.length > 0) {
      expect(about, `${each.name}'s measures`).toHaveLength(each.measures.length);
      expect(about, `${each.name}'s measures`).toStrictEqual(
        expect.arrayContaining([...each.measures]),
      );
    }
  }
};

/** Each author's next write, twice over: the second takes what the first put back. */
const closing = (): readonly Asked[] =>
  [...AUTHORS, ...AUTHORS].map((author, at) => ({
    name: becauseFreeTextSchema.parse(`closing-${String(at)}`),
    author,
    kind: "write",
    stopAfter: null,
    sameProcessAs: null,
  }));

const oneCase = async (random: Random): Promise<PendingWorld> => {
  const store: OneStore = random.below(2) === 0 ? "sqlite" : "evolu";
  // The older write still has Evolu to reach, so it's a store with Evolu it was left beside.
  const old = store === "evolu" && random.below(2) === 0;
  const world = pendingWorld(random, store, old ? OLDER : null);
  const { seen, look } = seenIn(world);
  const before: Went[] = [];
  look();
  await world.run(runsOf(random), (went) => {
    look();
    if (went.kind === "view") before.push(...world.went.filter(({ code }) => code !== null));
  });
  look();
  const begun = world.went.filter((each) => each.began);
  for (const each of world.went.filter(({ stopAfter }) => stopAfter === null)) {
    expect(each.code, `${each.name}: ${each.printed.join("\n")}`).toBe(0);
  }
  const view = world.went.find(({ kind }) => kind === "view");
  if (view === undefined) throw new Error("no view");
  expectCounted(view, before, begun, old);

  for (const each of closing()) await world.run([each]);
  for (const each of world.went.slice(-4)) expect(each.code, each.printed.join("\n")).toBe(0);
  expectKept(world, seen);
  const left = world.waiting().filter(({ name }) => !name.startsWith("closing"));
  expect(left, "left waiting").toStrictEqual([]);
  expect(
    world.files().filter((path) => /\.(?:writing|draining)-/u.test(path)),
    "files of runs that are gone",
  ).toStrictEqual([]);
  expect(
    world.named().filter((name) => !NAMED.test(name)),
    "names not the contract's",
  ).toStrictEqual([]);
  return world;
};

describe("P-PENDING: nothing waiting is lost (slice-033a, case 14)", () => {
  it("whatever order the runs go in, and wherever one is stopped", async ({ annotate }) => {
    // Act, Assert
    expect.hasAssertions();
    await generatedAsync(CASES, async (random) => {
      await oneCase(random);
      await annotate("one more order");
    });
    // It took 45 to 50 seconds in checks that passed (slice-031h).
  }, 120_000);

  it("a seed gives one order: the same runs end the same", async () => {
    // Act
    const twice = [seededRandom(7), seededRandom(7)].map(async (random) => {
      const world = pendingWorld(random, "sqlite", null);
      await world.run(runsOf(random));
      return { went: world.went, files: world.files().length, kept: namesIn(world) };
    });

    // Assert
    const [one, again] = await Promise.all(twice);
    expect(again).toStrictEqual(one);
  });
});
