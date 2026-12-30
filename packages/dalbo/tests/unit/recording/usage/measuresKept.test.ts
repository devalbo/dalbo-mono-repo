import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import {
  factId,
  type DurationMs,
  durationMsSchema,
  type FactType,
  type DalboFacts,
  fileTextSchema,
  JSONL_FS,
} from "dalbo-facts";
import { timingOn } from "#src/adapters/timings/timings.ts";
import { bothLockTimes, gatheredLockTimes } from "#src/recording/usage/lockTimes.ts";
import type { LockTimesGathered } from "#src/recording/usage/lockTimings.contract.ts";
import { rowsIn } from "#src/recording/usage/pendingLines.ts";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake, FakeOptions } from "#tests/helpers/fakeContext.ts";
import { leaveWaiting, pendingText } from "#tests/helpers/locks/pending/pendingText.ts";
import { joined, waitUnseen } from "dalbo-facts/shared-test";
import { TRIO_SEEN } from "#tests/helpers/sets/trio.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** What a run's locks came to, kept (slice-033a): waiting with its run, then in the stores about it. */

const PENDING = "/home/me/.local/share/dalbo/pending/0123456789ab.jsonl";

/** Milliseconds, as a test writes them. */
type Ms = z.input<typeof durationMsSchema>;
const ms = (raw: Ms): DurationMs => durationMsSchema.parse(raw);

/** The two stores a run's rows go to. */
const BOTH: readonly ("sqlite" | "evolu")[] = ["sqlite", "evolu"];

/** A fake whose runs each wait for the folder's lock as long as `waits` says, in turn; none after. */
const waiting = (waits: readonly (Ms | null)[], options: FakeOptions): Fake => {
  const left = [...waits];
  const { times, take } = gatheredLockTimes();
  const lockTimes: Pick<LockTimesGathered, "take"> = {
    take: () => {
      const waited = left.shift() ?? null;
      if (waited !== null) times.waited(waitUnseen("folder", ms(waited)));
      return take();
    },
  };
  return workspace({ ...options, lockTimes });
};

const linesIn = (fake: Fake) => rowsIn(fileTextSchema.parse(pendingText(fake, PENDING)));

const factsIn = (fake: Fake, store: "sqlite" | "evolu", type: FactType<DalboFacts>) =>
  [...fake.rows[store]].flatMap(([id, { fact }]) => (fact.type === type ? [{ id, fact }] : []));

/** Each measure a store holds, by its value and the command of the run it's about. */
const measuredIn = (fake: Fake, store: "sqlite" | "evolu") => {
  const runs = new Map(
    factsIn(fake, store, "commandRan").map(({ id, fact }) => [
      String(id),
      fact.type === "commandRan" ? fact.commandName : null,
    ]),
  );
  return factsIn(fake, store, "measured")
    .flatMap(({ fact }) =>
      fact.type === "measured"
        ? [`${String(runs.get(String(fact.aboutId)))} ${String(fact.measuredValue)}`]
        : [],
    )
    .toSorted();
};

const add = (fake: Fake, name: "one" | "two") => cli(fake, "slice", "add", "--name", name);

/** The run each measure SQLite holds is about. */
const aboutIn = (fake: Fake) =>
  factsIn(fake, "sqlite", "measured").flatMap(({ fact }) =>
    fact.type === "measured" ? [fact.aboutId] : [],
  );

/** The id a waiting run would be written with, its words as they are. */
const idOf = (row: ReturnType<typeof linesIn>[number] | undefined) => {
  if (row === undefined) throw new Error("no run was waiting");
  return factId(row.fact, row.author);
};

describe("a run's measures, kept", () => {
  it("wait alone once its run is written, then go in with its author's next write, about it", async () => {
    // Arrange
    const fake = waiting([5, 7], {});

    // Act
    await add(fake, "one");

    // Assert
    expect(linesIn(fake)).toMatchObject([
      {
        fact: { commandName: "slice add" },
        missing: [],
        locks: {
          measures: [{ measureName: "folder-lock-waited", measuredValue: 5, measureUnit: "ms" }],
          missing: null,
        },
      },
    ]);
    expect(measuredIn(fake, "sqlite")).toStrictEqual([]);

    // Act
    await add(fake, "two");

    // Assert
    for (const store of BOTH) {
      expect(measuredIn(fake, store)).toStrictEqual(["slice add 5"]);
      expect(factsIn(fake, store, "commandRan")).toHaveLength(2);
    }
    expect(linesIn(fake).map(({ locks }) => locks?.measures[0]?.measuredValue)).toStrictEqual([7]);
    const [first] = factsIn(fake, "sqlite", "measured");
    expect(first?.fact).toMatchObject({
      aboutKind: "commandRan",
      measuredBy: "dalbo",
      fromSlikId: null,
      fromSlikNamed: null,
    });
  });
});

describe("where a run's measures go", () => {
  it("never go into a store without their run: one restarted since is given both", async () => {
    // Arrange
    const fake = waiting([5], {});
    await add(fake, "one");
    fake.rows.sqlite.clear();
    fake.rows.evolu.clear();

    // Act
    await add(fake, "two");

    // Assert
    for (const store of BOTH) {
      expect(measuredIn(fake, store)).toStrictEqual(["slice add 5"]);
      expect(factsIn(fake, store, "commandRan")).toHaveLength(2);
    }
  });
});

describe("where a read's measures go, and where one store has them", () => {
  it("wait with a read's run, and both go in together", async () => {
    // Arrange
    const fake = waiting([3], {});

    // Act
    await cli(fake, "slices");

    // Assert
    expect(linesIn(fake)).toMatchObject([{ missing: null, locks: { missing: null } }]);

    // Act
    await add(fake, "one");

    // Assert
    expect(measuredIn(fake, "evolu")).toStrictEqual(["slices 3"]);
    expect(linesIn(fake)).toStrictEqual([]);
  });

  it("are missing the stores they haven't reached, apart from their run's", async () => {
    // Arrange
    const fake = waiting([5], { store: "sqlite" });

    // Act
    await add(fake, "one");

    // Assert
    expect(linesIn(fake)).toMatchObject([
      { missing: [{ shown: "evolu" }], locks: { missing: null } },
    ]);

    // Act
    await add(fake, "two");

    // Assert
    expect(measuredIn(fake, "sqlite")).toStrictEqual(["slice add 5"]);
    expect(linesIn(fake).map(({ missing, locks }) => [missing, locks?.missing])).toContainEqual([
      [{ shown: "evolu" }],
      [{ shown: "evolu" }],
    ]);
  });
});

describe("a run that's in every store, its measures in none", () => {
  it("has its measures wait for the stores the next write left out, and is itself in them all", async () => {
    // Arrange
    const first = waiting([5], { seen: TRIO_SEEN });
    await add(first, "one");
    const next = workspace({ store: "sqlite", seen: TRIO_SEEN });
    next.files.set(PENDING, pendingText(first, PENDING));

    // Act
    await add(next, "two");

    // Assert
    const [waits] = linesIn(next);
    expect(waits).toMatchObject({
      missing: [],
      locks: { missing: [{ shown: "evolu" }, { shown: JSONL_FS }] },
    });
  });
});

describe("whose measures they are", () => {
  it("each command of a block's its own (case 12)", async () => {
    // Arrange
    const fake = waiting([5, 7], {});

    // Act
    await cli(fake, "cmd", "blk-1", "dalbo slices", "dalbo slice add --name one");
    await add(fake, "two");

    // Assert
    expect(measuredIn(fake, "sqlite")).toStrictEqual(["slice add 7", "slices 5"]);
  });

  it("a run's with no author are dropped, never the next command's (case 12)", async () => {
    // Arrange
    const { times, take } = gatheredLockTimes();
    const asked = vi.fn<typeof take>(take);
    const fake = workspace({ author: undefined, lockTimes: { take: asked } });
    times.waited(waitUnseen("folder", ms(9)));

    // Act
    await cli(fake, "slices");

    // Assert
    expect(asked).toHaveBeenCalledTimes(1);

    // Act
    await cli(fake, "slices", "--author", "devalbo");

    // Assert
    expect(linesIn(fake)).toMatchObject([{ locks: null }]);
  });
});

describe("whose measures they are, and which are kept", () => {
  it("name the id their run is written with, its words changed by a newer scrubber (case 13)", async () => {
    // Arrange
    const fake = waiting([5], {});
    await cli(fake, "slices", "--because", "first");
    const old = pendingText(fake, PENDING).replace('"first"', joined('"p', 'assword=hunter2"'));
    const [before] = rowsIn(fileTextSchema.parse(old));
    leaveWaiting(fake, PENDING, PENDING, old);

    // Act
    await add(fake, "one");

    // Assert
    expect(measuredIn(fake, "sqlite")).toStrictEqual(["slices 5"]);
    const wasNamed = await idOf(before);
    expect(aboutIn(fake)).toHaveLength(1);
    expect(aboutIn(fake)).not.toContain(wasNamed);
  });
});

describe("a hold, as it's kept and as it's shown (case 11)", () => {
  it("the longest kept, where DALBO_TIMINGS gives the total", () => {
    // Arrange
    const { times, take } = gatheredLockTimes();
    const { lockTimes, timings } = timingOn(() => 0);
    const both = bothLockTimes(times, lockTimes);

    // Act
    for (const held of [40, 61, 7]) both.held("sqlite", ms(held));

    // Assert
    expect(take().map(({ measuredValue }) => measuredValue)).toStrictEqual([61]);
    expect(timings.report()).toContain("sqlite lock held ×3  108.0");
  });
});
