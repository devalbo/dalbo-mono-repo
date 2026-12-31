import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { judgeAfterKill, judgeKilled } from "#tests/stress/judging/judged.ts";
import {
  afterRunsSchema,
  killedTriedSchema,
  ranSchema,
} from "#tests/stress/judging/judged.contract.ts";

/** DAILY-01b (slice-031e), of STRESS-04: each thing it looks for after a kill, given to what judges its try, fails it. */

type RanTyped = z.input<typeof ranSchema>;
type After = z.input<typeof afterRunsSchema>;
const RIGHT = { exit: 0, pastItsBound: false, stdout: "", stderr: "" };
const ranAs = (typed: RanTyped["typed"], over: Partial<RanTyped>) =>
  ranSchema.parse({ ...RIGHT, typed, ...over });

/** One that ended well, with nothing said. */
const OK = ranAs("slices", {});
const PARITY = ranAs("slices", { exit: 1, stderr: "dalbo: the stores differ\nSTORE_PARITY\n" });
const LOCKED = ranAs("slices", { exit: 1, stderr: "STORE_LOCKED" });
const after = (slices: After["slices"], copied: After["copied"], write: After["write"]) =>
  judgeAfterKill(afterRunsSchema.parse({ slices, copied, write }));

describe("what comes after a kill", () => {
  it("worked, or did once facts copy, which it names, had run", () => {
    // Act, Assert
    expect(after(OK, null, OK)).toStrictEqual({ is: "worked" });

    // Arrange
    const worked = { is: "worked-by-its-advice", code: "STORE_PARITY" };

    // Act, Assert
    expect(after(PARITY, { copy: OK, slices: OK }, OK)).toStrictEqual(worked);
  });

  it.each([
    ["it's refused as anything else", LOCKED, null, OK],
    [
      "it's refused as anything else, though a copy puts it right",
      LOCKED,
      { copy: OK, slices: OK },
      OK,
    ],
    ["the stores differ and nothing was copied", PARITY, null, OK],
    ["the copy is refused", PARITY, { copy: LOCKED, slices: OK }, OK],
    ["the stores still differ after the copy", PARITY, { copy: OK, slices: PARITY }, OK],
    ["it hangs", ranAs("slices", { exit: null, pastItsBound: true }), null, OK],
    ["a write is refused after", OK, null, LOCKED],
    ["a write is refused after the copy", PARITY, { copy: OK, slices: OK }, LOCKED],
  ])("is broken where %s, saying what was printed", (_name, slices, copied, write) => {
    // Act, Assert
    expect(after(slices, copied, write)).toMatchObject({ is: "broken" });
  });

  it("is broken with the words of the command that failed", () => {
    // Act, Assert
    expect(JSON.stringify(after(LOCKED, null, OK))).toContain("STORE_LOCKED");
  });
});

const TO_FINISH = ranAs("slices", {
  stderr:
    "dalbo: cl-b's slice add, stopped at 14:40, isn't in every store yet: the next write finishes it\n",
});
const DONE = ranAs("slice add", {
  stderr: "dalbo: your slice add of 14:40 is in every store: sliceAdded slice-002 eHJlhrNL\n",
});

describe("what comes after a kill between two stores", () => {
  it("is finished by the next write where the read said so and the write did", () => {
    // Act, Assert
    expect(after(TO_FINISH, null, DONE)).toStrictEqual({ is: "finished-by-the-next-write" });
  });

  it("worked where the write alone says so, killed with only its note left", () => {
    // Act, Assert
    expect(after(OK, null, DONE)).toStrictEqual({ is: "worked" });
  });

  it.each([
    ["the write says nothing of what the read said it finishes", TO_FINISH, OK],
    ["the write is refused", TO_FINISH, LOCKED],
    [
      "the read says more beside it",
      ranAs("slices", { stderr: `${TO_FINISH.stderr}Warning\n` }),
      DONE,
    ],
    ["the read says it and is refused", ranAs("slices", { ...TO_FINISH, exit: 1 }), DONE],
    ["the write says it and is refused", TO_FINISH, ranAs("slice add", { ...DONE, exit: 1 })],
    ["each says the other's line", ranAs("slices", DONE), ranAs("slice add", TO_FINISH)],
  ])("is broken where %s", (_name, slices, write) => {
    // Act, Assert
    expect(after(slices, null, write)).toMatchObject({ is: "broken" });
  });
});

type KilledAfter = z.input<typeof killedTriedSchema>["after"];
const WORKED: KilledAfter = { is: "worked" };
type KilledHeld = z.input<typeof killedTriedSchema>["afterRead"][number];
type RowsIn = Readonly<Partial<Record<KilledHeld["store"], KilledHeld["rows"]>>>;
const rowsIn = (held: RowsIn) => Object.entries(held).map(([store, rows]) => ({ store, rows }));
/** `held` after the read, `then` after the write, and `next` that write's own. */
const killedWith = (how: KilledAfter, held: RowsIn, then: RowsIn, next: RowsIn) =>
  judgeKilled(
    killedTriedSchema.parse({
      after: how,
      whole: 3,
      afterRead: rowsIn(held),
      afterWrite: rowsIn(then),
      nextWrite: rowsIn(next),
    }),
  ).map(({ is, store }) => (store === null ? is : `${is} in ${store}`));
/** The next write whole in each. */
const WHOLE: RowsIn = { sqlite: 3, evolu: 3 };
const killedTwice = (how: KilledAfter, held: RowsIn, then: RowsIn) =>
  killedWith(how, held, then, WHOLE);
/** The same at both looks. */
const killedThen = (how: KilledAfter, held: RowsIn) => killedTwice(how, held, held);
const killed = (held: RowsIn) => killedThen(WORKED, held);
const FINISHED: KilledAfter = { is: "finished-by-the-next-write" };

describe("a killed writer's try", () => {
  it("is right with its write whole, or not there, in every store", () => {
    // Act, Assert
    expect(killed({ sqlite: 3, evolu: 3 })).toStrictEqual([]);
    expect(killed({ sqlite: 0, evolu: 0 })).toStrictEqual([]);
    expect(
      killedThen({ is: "worked-by-its-advice", code: "STORE_PARITY" }, { sqlite: 3 }),
    ).toStrictEqual([]);
  });

  it("fails on a slice half there, or more than there", () => {
    // Act, Assert
    expect(killed({ sqlite: 2, evolu: 2 })).toStrictEqual([
      "half-there in sqlite",
      "half-there in evolu",
    ]);
    expect(killed({ sqlite: 4 })).toStrictEqual(["half-there in sqlite"]);
  });

  it("fails where it's whole in one store and not there in another", () => {
    // Act, Assert
    expect(killed({ sqlite: 3, evolu: 0 })).toStrictEqual(["stores-differ"]);
  });

  it("fails where nothing worked after, though it's whole, and where no store was looked at", () => {
    // Act, Assert
    expect(killedThen({ is: "broken", printed: "STORE_LOCKED" }, { sqlite: 3 })).toStrictEqual([
      "broken",
    ]);
    expect(killed({})).toStrictEqual(["nothing-looked-at"]);
  });
});

describe("a killed writer's try, finished by the next write", () => {
  it("is right with the stores apart after the read, and the write whole in each after the next", () => {
    // Act, Assert
    expect(killedTwice(FINISHED, { sqlite: 0, evolu: 3 }, { sqlite: 3, evolu: 3 })).toStrictEqual(
      [],
    );
  });

  it("fails where the read said nothing of it, though the next write put it right", () => {
    // Act, Assert
    expect(killedTwice(WORKED, { sqlite: 0, evolu: 3 }, { sqlite: 3, evolu: 3 })).toStrictEqual([
      "stores-differ",
    ]);
  });

  it("fails where the next write left the stores apart, or the write half there", () => {
    // Act, Assert
    expect(killedTwice(WORKED, { sqlite: 3, evolu: 3 }, { sqlite: 0, evolu: 3 })).toStrictEqual([
      "stores-differ",
    ]);
    expect(killedTwice(FINISHED, { sqlite: 0, evolu: 3 }, { sqlite: 2, evolu: 3 })).toStrictEqual([
      "half-there in sqlite",
    ]);
  });

  it("fails on a store half written at the read, whatever the read said", () => {
    // Act, Assert
    expect(killedTwice(FINISHED, { sqlite: 1, evolu: 3 }, { sqlite: 3, evolu: 3 })).toStrictEqual([
      "half-there in sqlite",
    ]);
  });

  it("fails where what was to be finished is gone from every store", () => {
    // Act, Assert
    expect(killedTwice(FINISHED, { sqlite: 0, evolu: 3 }, { sqlite: 0, evolu: 0 })).toStrictEqual([
      "lost",
    ]);
  });
});

describe("a killed writer's try, and the write after it", () => {
  it.each([
    ["none of its rows", 0],
    ["some of its rows", 1],
    ["a row more, of the killed one, turned up late", 4],
  ])("fails where one store has %s", (_name, sqlite) => {
    // Act, Assert
    expect(
      killedWith(FINISHED, { sqlite: 0, evolu: 3 }, WHOLE, { sqlite, evolu: 3 }),
    ).toStrictEqual(["half-there in sqlite"]);
  });

  it("isn't looked at where that write failed, which is told already", () => {
    // Arrange
    const broken: KilledAfter = { is: "broken", printed: "STORE_LOCKED" };

    // Act, Assert
    expect(killedWith(broken, WHOLE, WHOLE, { sqlite: 0, evolu: 0 })).toStrictEqual(["broken"]);
  });
});
