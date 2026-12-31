import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { judgeSends } from "#tests/stress/judging/judged.ts";
import { ranSchema, sendsTriedSchema } from "#tests/stress/judging/judged.contract.ts";

/** DAILY-01b (slice-031e): each thing a stress case looks for, given to what judges its try, fails it. */

type RanTyped = z.input<typeof ranSchema>;
type Sends = z.input<typeof sendsTriedSchema>;
type Held = Sends["before"][number];
type HeldIn = Sends["held"][number];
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
