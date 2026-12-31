import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { judgeAfterKill, judgeKilled, judgeSends } from "#tests/stress/judging/judged.ts";
import {
  afterRunsSchema,
  killedTriedSchema,
  ranSchema,
  sendsTriedSchema,
} from "#tests/stress/judging/judged.contract.ts";

/** DAILY-01b (slice-031e): each thing a stress case looks for, given to what judges its try, fails it. */

type RanTyped = z.input<typeof ranSchema>;
type Sends = z.input<typeof sendsTriedSchema>;
type Held = Sends["before"][number];
type HeldIn = Sends["held"][number];
type After = z.input<typeof afterRunsSchema>;
const RIGHT = { exit: 0, pastItsBound: false, stdout: "", stderr: "" };
const ranAs = (typed: RanTyped["typed"], over: Partial<RanTyped>) =>
  ranSchema.parse({ ...RIGHT, typed, ...over });
/** One that ended well, with nothing said. */
const run = (typed: RanTyped["typed"]) => ranAs(typed, {});
const sent = (by: Held["by"], words: Held["words"], number: Held["number"]): Held => ({
  by,
  words,
  number,
});

/** Two sends at once by an author who had sent one, right in both stores. */
const ONE = sent("cl-b", "one", 2);
const TWO = sent("cl-b", "two", 3);
const FIRST = run("sliks tx one");
const SENDS = {
  ran: [FIRST, run("sliks tx two")],
  asked: [
    { by: "cl-b", words: "one" },
    { by: "cl-b", words: "two" },
  ],
  before: [sent("cl-b", "first", 1)],
  held: { sqlite: [ONE, TWO], evolu: [TWO, ONE] },
};
/** Each store's name, and what it has. */
const heldOf = (held: Readonly<Partial<Record<HeldIn["store"], HeldIn["has"]>>>) =>
  Object.entries(held).map(([store, has]) => ({ store, has }));
type SendsOver = Partial<
  Readonly<Pick<Sends, "ran" | "asked"> & Record<"held", Parameters<typeof heldOf>[0]>>
>;
const sendsWith = (over: SendsOver) => {
  const { held, ...rest } = { ...SENDS, ...over };
  return judgeSends(sendsTriedSchema.parse({ ...rest, held: heldOf(held) })).map(({ is, store }) =>
    store === null ? is : `${is} in ${store}`,
  );
};

const sends = () => sendsWith({});

describe("a try of sends at once", () => {
  it("is right with each message once, each number once, whatever the order, and by two authors", () => {
    // Act, Assert
    expect(sends()).toStrictEqual([]);

    // Arrange
    const theirs = sent("cl-c", "one", 2);

    // Act, Assert
    expect(
      sendsWith({
        asked: [...SENDS.asked, { by: "cl-c", words: "one" }],
        held: { sqlite: [ONE, TWO, theirs], evolu: [theirs, ONE, TWO] },
      }),
    ).toStrictEqual([]);
  });
});

describe("a try of sends at once gone wrong", () => {
  it.each([
    ["a message lost in one store", [ONE], ["lost in sqlite", "stores-differ"]],
    [
      "one kept twice",
      [ONE, TWO, sent("cl-b", "two", 4)],
      ["kept-twice in sqlite", "stores-differ"],
    ],
    [
      "one nobody sent",
      [ONE, TWO, sent("cl-b", "three", 4)],
      ["not-sent in sqlite", "stores-differ"],
    ],
    [
      "another's author on it",
      [ONE, sent("cl-c", "two", 3)],
      ["lost in sqlite", "not-sent in sqlite", "stores-differ"],
    ],
    [
      "a number used twice",
      [ONE, sent("cl-b", "two", 2)],
      ["number-twice in sqlite", "stores-differ"],
    ],
    [
      "the number of one sent before",
      [ONE, sent("cl-b", "two", 1)],
      ["number-twice in sqlite", "stores-differ"],
    ],
    [
      "the two stores' numbers the other way round",
      [sent("cl-b", "one", 3), sent("cl-b", "two", 2)],
      ["stores-differ"],
    ],
  ])("fails on %s", (_name, sqlite, faults) => {
    // Act, Assert
    expect(sendsWith({ held: { ...SENDS.held, sqlite } }).toSorted()).toStrictEqual(faults);
  });
});

describe("a try of sends at once gone wrong in every store", () => {
  it("fails on a message every store lost, and a number twice in every store, the stores agreeing", () => {
    // Act, Assert
    expect(sendsWith({ held: { sqlite: [ONE], evolu: [ONE] } })).toStrictEqual([
      "lost in sqlite",
      "lost in evolu",
    ]);

    // Arrange
    const twice = [ONE, sent("cl-b", "two", 2)];

    // Act, Assert
    expect(sendsWith({ held: { sqlite: twice, evolu: twice } })).toStrictEqual([
      "number-twice in sqlite",
      "number-twice in evolu",
    ]);
  });
});

describe("a try's commands", () => {
  it.each([
    ["refused", { exit: 1, stderr: "dalbo: STORE_LOCKED" }, "refused"],
    ["refused with nothing said", { exit: 2 }, "refused"],
    ["ended by a signal", { exit: null }, "refused"],
    ["killed at its bound", { exit: null, pastItsBound: true }, "past-its-bound"],
    ["right, with something on stderr", { stderr: "(node:1) Warning" }, "said-on-stderr"],
  ])("fail it when one is %s, though every message is there", (_name, over, fault) => {
    // Act, Assert
    expect(sendsWith({ ran: [FIRST, ranAs("slices", over)] })).toStrictEqual([fault]);
  });

  it("each say so, and which it was", () => {
    // Arrange
    const ran = [ranAs("sliks tx one", { exit: 1 }), ranAs("sliks tx two", { exit: 1 })];
    const given = sendsTriedSchema.parse({
      ...SENDS,
      ran,
      held: heldOf(SENDS.held),
    });

    // Act
    const words = judgeSends(given).map(({ what }) => what);

    // Assert
    expect(words).toHaveLength(2);
    expect(words[0]).toContain("sliks tx one");
    expect(words[1]).toContain("sliks tx two");
  });

  it.each([
    ["no store", { held: {} }],
    ["no command", { ran: [] }],
    ["no message", { asked: [], held: { sqlite: [] } }],
  ])("aren't right with %s looked at", (_name, over) => {
    // Act, Assert
    expect(sendsWith(over)).toStrictEqual(["nothing-looked-at"]);
  });
});

const OK = run("slices");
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
/** `held` after the read, and `then` after the write. */
const killedTwice = (how: KilledAfter, held: RowsIn, then: RowsIn) =>
  judgeKilled(
    killedTriedSchema.parse({
      after: how,
      whole: 3,
      afterRead: rowsIn(held),
      afterWrite: rowsIn(then),
    }),
  ).map(({ is, store }) => (store === null ? is : `${is} in ${store}`));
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
