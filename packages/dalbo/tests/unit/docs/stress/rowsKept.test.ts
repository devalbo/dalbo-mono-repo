import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { ranSchema } from "#tests/stress/judging/judged.contract.ts";
import {
  judgeKept,
  judgeRelay,
  keptByLabelling,
  keptByPolling,
  keptBySending,
  locksRead,
} from "#tests/stress/judging/rowsKept.ts";
import { type OneStore, type Row, rowSchema } from "#tests/stress/running/held.ts";

/** DAILY-01b (slice-031e): each row a try can lose beside a message, and a relay or a lock not looked at, fails it. */

type Written = z.input<typeof rowSchema>;
const row = (id: Written["id"], type: Written["type"], rest: Partial<Written>): Row =>
  rowSchema.parse({ ...rest, id, type });
/** Another like it, but for what's given. */
const like = (one: Row, over: Partial<Written>): Row => rowSchema.parse({ ...one, ...over });
/** The message there before, which cl-d answers. */
const WAS = [
  row("m1", "slikWritten", { writtenByAgent: "cl-a", slikNumber: 1, slikText: "before" }),
];
const MESSAGE = row("m2", "slikWritten", {
  writtenByAgent: "cl-d",
  slikNumber: 1,
  slikText: "from cl-d",
});
const TO = row("t", "slikAddressedTo", { slikId: "m2", toAgent: "cl-c" });
const REQUEST = row("r", "rowLabelled", { author: "cl-d", aboutId: "m2", label: "request" });
const LABEL = row("l", "rowLabelled", { author: "cl-d", aboutId: "m1", label: "accepted" });
const SEEN = row("s", "slikSeen", { seenByAgent: "cl-d", slikId: "m1" });
const RECORD = row("c", "commandRan", { commandName: "label", durationMs: 5 });
const ALL = [MESSAGE, TO, REQUEST, LABEL, SEEN, RECORD];

const ASKED = [
  ...keptBySending("cl-d", "from cl-d", "cl-c"),
  keptByLabelling("cl-d", "cl-a/1", "accepted"),
  keptByPolling("cl-d", "cl-a/1"),
];
const faultsOf = (sqlite: readonly Row[], evolu: readonly Row[]) =>
  judgeKept({
    was: WAS,
    added: new Map<OneStore, readonly Row[]>([
      ["sqlite", sqlite],
      ["evolu", evolu],
    ]),
    asked: ASKED,
  }).map(({ is, store, what }) => `${is}${store === null ? "" : ` in ${store}`}: ${what}`);
const without = (one: Row) => ALL.filter((other) => other !== one);

describe("what a try kept beside its messages", () => {
  it("is right with each there once, whatever the order of the rows and of their fields", () => {
    // Arrange
    const turned = ALL.toReversed().map((one) => {
      const { id, type, ...rest } = one;
      return { ...rest, type, id };
    });

    // Act, Assert
    expect(faultsOf(ALL, turned)).toStrictEqual([]);
  });

  it.each([
    ["a label", LABEL, "cl-d labels cl-a/1 accepted"],
    ["a seen mark", SEEN, "cl-d saw cl-a/1"],
    ["an address", TO, `cl-d's "from cl-d" is to cl-c`],
    ["a message's own label", REQUEST, `cl-d labels cl-d's "from cl-d" request`],
  ])("isn't right with %s lost in every store, or in one", (_name, lost, words) => {
    // Act, Assert
    expect(faultsOf(without(lost), without(lost))).toStrictEqual([
      `lost in sqlite: ${words}`,
      `lost in evolu: ${words}`,
    ]);
    expect(faultsOf(ALL, without(lost))).toStrictEqual([
      `lost in evolu: ${words}`,
      `stores-differ: their ${lost.type} rows`,
    ]);
  });
});

describe("what a try kept that it shouldn't have", () => {
  it("isn't right with one there twice, or one nobody asked for", () => {
    // Arrange
    const twice = [...ALL, like(SEEN, { id: "s2" })];

    // Act, Assert
    expect(faultsOf(twice, twice)).toStrictEqual([
      "kept-twice in sqlite: cl-d saw cl-a/1",
      "kept-twice in evolu: cl-d saw cl-a/1",
    ]);

    // Arrange
    const another = [...ALL, like(LABEL, { id: "l2", author: "cl-e" })];

    // Act, Assert
    expect(faultsOf(another, another)).toStrictEqual([
      "not-sent in sqlite: cl-e labels cl-a/1 accepted",
      "not-sent in evolu: cl-e labels cl-a/1 accepted",
    ]);
  });

  it("isn't right with one about a message that isn't there", () => {
    // Arrange
    const astray = [...without(SEEN), like(SEEN, { slikId: "m9" })];

    // Act, Assert
    expect(faultsOf(astray, astray)).toContain(
      "not-sent in sqlite: cl-d saw a message that isn't there",
    );
  });
});

describe("the stores of a try, beside each other", () => {
  it.each([
    ["missing from one", without(RECORD)],
    ["with another value in one", [...without(RECORD), like(RECORD, { durationMs: 6 })]],
    ["with another ID in one", [...without(RECORD), like(RECORD, { id: "c2" })]],
  ])("isn't right with a row of any other kind %s", (_name, evolu) => {
    // Act, Assert
    expect(faultsOf(ALL, evolu)).toStrictEqual(["stores-differ: their commandRan rows"]);
  });

  it("isn't right with no store looked at, or nothing asked for", () => {
    // Arrange
    const nothing = [{ is: "nothing-looked-at" }];

    // Act, Assert
    expect(judgeKept({ was: WAS, added: new Map(), asked: ASKED })).toMatchObject(nothing);
    expect(
      judgeKept({
        was: WAS,
        added: new Map<OneStore, readonly Row[]>([["sqlite", []]]),
        asked: [],
      }),
    ).toMatchObject(nothing);
  });
});

describe("a try's relay", () => {
  it("is right where it was given messages, or there's none, and not where it was given nothing", () => {
    // Act, Assert
    expect(judgeRelay(14)).toStrictEqual([]);
    expect(judgeRelay(null)).toStrictEqual([]);
    expect(judgeRelay(0)).toMatchObject([{ is: "nothing-looked-at" }]);
  });
});

const NONE = { longestWaitMs: null, longestHoldMs: null };
const usageAs = (over: Partial<z.input<typeof ranSchema>>) =>
  ranSchema.parse({
    typed: "pnpm dalbo usage --locks",
    exit: 0,
    pastItsBound: false,
    stderr: "",
    stdout: `command   lock    runs  refused  median wait  longest wait  median hold  longest hold
label     folder     5        0         0 ms         12 ms        50 ms         51 ms
sliks tx  folder     6        0         1 ms          9 ms        58 ms         77 ms
`,
    ...over,
  });

const usage = () => usageAs({});

describe("the locks' times", () => {
  it("are the longest of any line, and of the tries before", () => {
    // Act
    const { longest, faults } = locksRead(usage(), NONE);

    // Assert
    expect({ longest, faults }).toStrictEqual({
      longest: { longestWaitMs: 12, longestHoldMs: 77 },
      faults: [],
    });

    // Arrange
    const had = { longestWaitMs: 40, longestHoldMs: 60 };

    // Act, Assert
    expect(locksRead(usage(), had).longest).toStrictEqual({ longestWaitMs: 40, longestHoldMs: 77 });
  });

  it("are none, and a fault, where no line was read: never 0 ms", () => {
    // Arrange
    const headed = usageAs({ stdout: "command  lock  waited\nlabel  folder  12 ms\n" });

    // Act, Assert
    expect(locksRead(headed, NONE)).toMatchObject({
      longest: NONE,
      faults: [{ is: "nothing-looked-at" }],
    });
  });

  it("are a fault where the command is refused, as it is where the stores differ", () => {
    // Arrange
    const refused = usageAs({ exit: 1, stderr: "STORE_PARITY" });

    // Act, Assert
    expect(locksRead(refused, NONE)).toMatchObject({ longest: NONE, faults: [{ is: "refused" }] });
  });
});
