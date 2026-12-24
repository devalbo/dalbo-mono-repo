// @vitest-environment node
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  claimSchema,
  claimsIn,
  isAlive,
  keptClaim,
  keptGivenBack,
  NO_KEEPER,
} from "@brute-force-games/vitest-preset";
import type { Claim } from "@brute-force-games/vitest-preset";
import { describe, expect, it } from "vitest";
import { giveBack, linkedBack, POOL_FILES, slotIn, takenAway } from "../src/poolFiles.ts";
import type { SlotText } from "../src/poolFiles.ts";

/** The pool's slot files, each a claim naming its task (src/poolFiles.ts; roadmap slice-282). */

/** A fresh pool's folder, in a folder of its own, not yet made. */
const freshPool = (): ReturnType<typeof slotIn> => {
  const scratch = mkdtempSync(join(tmpdir(), "bfg-pool-"));
  return join(scratch, "pool");
};

/** A claim by `pid` for room's tests. */
const claimBy = (pid: Claim["pid"]): Claim =>
  claimSchema.parse({ pid, task: "@brute-force-games/room#test", since: 1000 });

/** The claim in a slot's file, read as one. */
const claimRead = (path: ReturnType<typeof slotIn>): Claim =>
  claimSchema.parse(JSON.parse(readFileSync(path, "utf8")));

/** A process that's surely gone. */
const GONE = 2_147_483_646;

describe("a pool's slot files", () => {
  it("are made once each, naming their claim, and given back", () => {
    // Arrange
    const pool = freshPool();

    // Act
    const first = POOL_FILES.claim(pool, 1, claimBy(process.pid), NO_KEEPER);
    const again = POOL_FILES.claim(pool, 1, claimBy(process.pid), NO_KEEPER);
    const written = claimRead(slotIn(pool, 1));
    giveBack([slotIn(pool, 1)], claimBy(process.pid), NO_KEEPER)();

    // Assert
    expect({ first, again, written, back: existsSync(slotIn(pool, 1)) }).toStrictEqual({
      first: slotIn(pool, 1),
      again: undefined,
      written: claimBy(process.pid),
      back: false,
    });
  });
});

describe("a pool's slot files, given back", () => {
  it("are left where another task's claim is in them now", () => {
    // Arrange: slot 1 taken away from this task and remade by another.
    const pool = freshPool();
    mkdirSync(pool, { recursive: true });
    writeFileSync(slotIn(pool, 1), JSON.stringify(claimBy(1)));

    // Act
    giveBack([slotIn(pool, 1)], claimBy(process.pid), NO_KEEPER)();

    // Assert
    expect(claimRead(slotIn(pool, 1))).toStrictEqual(claimBy(1));
  });
});

/** Each file left in `pool`, by name, with its text. */
const leftIn = (pool: ReturnType<typeof slotIn>): Readonly<Record<SlotText, SlotText>> =>
  Object.fromEntries(
    readdirSync(pool).map((name) => [name, readFileSync(join(pool, name), "utf8")]),
  );

describe("a dead slot's file, taken away", () => {
  it.each([
    { what: "is removed while it's the claim read", judged: "dead", left: {} },
    {
      what: "is put back where another task remade it first",
      judged: "other",
      left: { "slot-1.claim": "dead" },
    },
  ])("$what", ({ judged, left }) => {
    // Arrange
    const pool = freshPool();
    mkdirSync(pool, { recursive: true });
    writeFileSync(slotIn(pool, 1), "dead");

    // Act
    takenAway(slotIn(pool, 1), judged);

    // Assert
    expect(leftIn(pool)).toStrictEqual(left);
  });

  it("is left alone where another task took it away first", () => {
    // Arrange
    const pool = freshPool();
    mkdirSync(pool, { recursive: true });

    // Act
    takenAway(slotIn(pool, 1), "dead");

    // Assert
    expect(leftIn(pool)).toStrictEqual({});
  });
});

describe("a slot's file, put back", () => {
  it("leaves the slot a third task made while it was aside", () => {
    // Arrange
    const pool = freshPool();
    mkdirSync(pool, { recursive: true });
    writeFileSync(join(pool, "aside"), "moved");
    writeFileSync(slotIn(pool, 1), "third");

    // Act
    linkedBack(join(pool, "aside"), slotIn(pool, 1));

    // Assert
    expect(leftIn(pool)).toStrictEqual({ aside: "moved", "slot-1.claim": "third" });
  });
});

describe("a pool's slot files, held before", () => {
  it.each([
    { what: "a slot whose task died", before: JSON.stringify(claimBy(GONE)) },
    { what: "a slot whose file isn't a claim", before: "412" },
  ])("frees $what, for the next", ({ before }) => {
    // Arrange
    const pool = freshPool();
    mkdirSync(pool, { recursive: true });
    writeFileSync(slotIn(pool, 1), before);

    // Act
    const claimed = POOL_FILES.claim(pool, 1, claimBy(process.pid), NO_KEEPER);

    // Assert
    expect({ claimed, left: claimRead(slotIn(pool, 1)) }).toStrictEqual({
      claimed: slotIn(pool, 1),
      left: claimBy(process.pid),
    });
  });

  it("keeps a slot a live task holds, though not ours", () => {
    // Arrange
    const pool = freshPool();
    mkdirSync(pool, { recursive: true });
    writeFileSync(slotIn(pool, 1), JSON.stringify(claimBy(1)));

    // Act
    const claimed = POOL_FILES.claim(pool, 1, claimBy(process.pid), NO_KEEPER);

    // Assert
    expect({ claimed, left: claimRead(slotIn(pool, 1)) }).toStrictEqual({
      claimed: undefined,
      left: claimBy(1),
    });
  });
});

describe("a pool's free slots", () => {
  it("are those no task holds, or whose task has died", () => {
    // Arrange: slot 1 held by a live process, slot 2 by a dead one, slot 3 by none.
    const pool = freshPool();
    mkdirSync(pool, { recursive: true });
    writeFileSync(slotIn(pool, 1), JSON.stringify(claimBy(1)));
    writeFileSync(slotIn(pool, 2), JSON.stringify(claimBy(GONE)));

    // Act, Assert
    expect([1, 2, 3].map((slot) => POOL_FILES.free(pool, slot))).toStrictEqual([false, true, true]);
  });
});

describe("a pool's claims, as the load lock reads them", () => {
  it("are each slot's claim, live or not, by slot, skipping what isn't one", () => {
    // Arrange
    const pool = freshPool();
    mkdirSync(pool, { recursive: true });
    writeFileSync(slotIn(pool, 10), JSON.stringify(claimBy(GONE)));
    writeFileSync(slotIn(pool, 2), JSON.stringify(claimBy(1)));
    writeFileSync(slotIn(pool, 3), "412");
    writeFileSync(join(pool, "notes.txt"), JSON.stringify(claimBy(1)));

    // Act, Assert
    expect([claimsIn(pool), claimsIn(join(pool, "none"))]).toStrictEqual([
      [
        { slot: 2, claim: claimBy(1) },
        { slot: 10, claim: claimBy(GONE) },
      ],
      [],
    ]);
  });
});

describe("the pool's clock", () => {
  it("pauses for the time asked, and reads the time now", () => {
    // Arrange
    const before = POOL_FILES.now();

    // Act
    POOL_FILES.pause(20);

    // Assert
    expect(POOL_FILES.now() - before).toBeGreaterThanOrEqual(19);
  });
});

describe("whether a process lives", () => {
  it("is so for this one, and for one we may not signal; not for one that's gone", () => {
    // Act, Assert
    expect([isAlive(process.pid), isAlive(1), isAlive(GONE)]).toStrictEqual([true, true, false]);
  });
});

/** A run that keeps slots between its tasks. */
type RunKeeper = Parameters<typeof keptClaim>[0];

/** A run keeping `keeps` slots between its tasks, as the live process 1, which we may not signal. */
const runKeeping = (keeps: RunKeeper["keeps"]): RunKeeper => ({
  kind: "run",
  pid: 1,
  keeps,
});

/** A pool whose slot 1 the run keeps, slot 2 a live task of another run holds, slot 3 none. */
const keptPool = (): ReturnType<typeof slotIn> => {
  const pool = freshPool();
  mkdirSync(pool, { recursive: true });
  writeFileSync(slotIn(pool, 1), JSON.stringify(keptClaim(runKeeping(2), 500)));
  writeFileSync(slotIn(pool, 2), JSON.stringify(claimBy(process.pid)));
  return pool;
};

describe("a pool's slots, kept by a run between its tasks", () => {
  it("are kept for its own tasks alone, which take them", () => {
    // Arrange
    const pool = keptPool();

    // Act
    const kept = [1, 2, 3].map((slot) => POOL_FILES.kept(pool, slot, runKeeping(2)));
    const byAnother = POOL_FILES.claim(pool, 1, claimBy(process.pid), NO_KEEPER);
    const byItsTask = POOL_FILES.claim(pool, 1, claimBy(process.pid), runKeeping(2));

    // Assert
    expect({ kept, byAnother, byItsTask, left: claimRead(slotIn(pool, 1)) }).toStrictEqual({
      kept: [true, false, false],
      byAnother: undefined,
      byItsTask: slotIn(pool, 1),
      left: claimBy(process.pid),
    });
  });

  it("are given back to the run as its task ends, while it keeps fewer than its share", () => {
    // Arrange: slot 1 already kept; this task holds slots 2 and 3; the run keeps two.
    const pool = keptPool();
    writeFileSync(slotIn(pool, 3), JSON.stringify(claimBy(process.pid)));

    // Act
    giveBack([slotIn(pool, 2), slotIn(pool, 3)], claimBy(process.pid), runKeeping(2))();

    // Assert
    expect(claimsIn(pool).map(({ slot, claim }) => [slot, claim.pid])).toStrictEqual([
      [1, 1],
      [2, 1],
    ]);
  });

  it("are given back to the pool once the run ends, leaving other tasks' slots", () => {
    // Arrange
    const pool = keptPool();

    // Act
    keptGivenBack(pool, 1);

    // Assert
    expect(claimsIn(pool)).toStrictEqual([{ slot: 2, claim: claimBy(process.pid) }]);
  });
});
