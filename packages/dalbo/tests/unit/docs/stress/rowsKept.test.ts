import { describe, expect, it } from "vitest";
import { ranSchema } from "../../../stress/judging/judged.contract.ts";
import {
  judgeKept,
  judgeRelay,
  judgeTogether,
  keptByLabelling,
  keptByPolling,
  keptBySending,
  locksRead,
} from "../../../stress/judging/rowsKept.ts";
import type { Row } from "../../../stress/running/held.ts";

/** DAILY-01b (slice-031e): each row a try can lose beside a message, and a relay or a lock not looked at, fails it. */

const row = (id: string, type: string, rest: Readonly<Record<string, unknown>>): Row => ({
  id,
  type,
  ...rest,
});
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
const faultsOf = (sqlite: readonly Row[], evolu: readonly Row[], asked = ASKED) =>
  judgeKept({
    was: WAS,
    added: new Map([
      ["sqlite", sqlite],
      ["evolu", evolu],
    ]),
    asked,
  }).map(({ is, store, what }) => `${is}${store === null ? "" : ` in ${store}`}: ${what}`);
const without = (one: Row) => ALL.filter((other) => other !== one);

describe("what a try kept beside its messages", () => {
  it("is right with each there once, whatever the order of the rows and of their fields", () => {
    const turned = ALL.toReversed().map((one) => {
      const { id, type, ...rest } = one;
      return { ...rest, type, id };
    });
    expect(faultsOf(ALL, turned)).toEqual([]);
  });

  it.each([
    ["a label", LABEL, "cl-d labels cl-a/1 accepted"],
    ["a seen mark", SEEN, "cl-d saw cl-a/1"],
    ["an address", TO, `cl-d's "from cl-d" is to cl-c`],
    ["a message's own label", REQUEST, `cl-d labels cl-d's "from cl-d" request`],
  ])("isn't right with %s lost in every store, or in one", (_name, lost, words) => {
    expect(faultsOf(without(lost), without(lost))).toEqual([
      `lost in sqlite: ${words}`,
      `lost in evolu: ${words}`,
    ]);
    expect(faultsOf(ALL, without(lost))).toEqual([
      `lost in evolu: ${words}`,
      `stores-differ: their ${lost.type} rows`,
    ]);
  });

  it("isn't right with one there twice, or one nobody asked for", () => {
    const twice = [...ALL, { ...SEEN, id: "s2" }];
    expect(faultsOf(twice, twice)).toEqual([
      "kept-twice in sqlite: cl-d saw cl-a/1",
      "kept-twice in evolu: cl-d saw cl-a/1",
    ]);
    const another = [...ALL, { ...LABEL, id: "l2", author: "cl-e" }];
    expect(faultsOf(another, another)).toEqual([
      "not-sent in sqlite: cl-e labels cl-a/1 accepted",
      "not-sent in evolu: cl-e labels cl-a/1 accepted",
    ]);
  });

  it("isn't right with one about a message that isn't there", () => {
    const astray = [...without(SEEN), { ...SEEN, slikId: "m9" }];
    expect(faultsOf(astray, astray)).toContain(
      "not-sent in sqlite: cl-d saw a message that isn't there",
    );
  });

  it.each([
    ["missing from one", without(RECORD)],
    ["with another value in one", [...without(RECORD), { ...RECORD, durationMs: 6 }]],
    ["with another ID in one", [...without(RECORD), { ...RECORD, id: "c2" }]],
  ])("isn't right with a row of any other kind %s", (_name, evolu) => {
    expect(faultsOf(ALL, evolu)).toEqual(["stores-differ: their commandRan rows"]);
  });

  it("isn't right with no store looked at, or nothing asked for", () => {
    const nothing = [{ is: "nothing-looked-at" }];
    expect(judgeKept({ was: WAS, added: new Map(), asked: ASKED })).toMatchObject(nothing);
    expect(judgeKept({ was: WAS, added: new Map([["sqlite", []]]), asked: [] })).toMatchObject(
      nothing,
    );
  });
});

describe("a try's relay", () => {
  it("is right where it was given messages, or there's none, and not where it was given nothing", () => {
    expect(judgeRelay(14)).toEqual([]);
    expect(judgeRelay(null)).toEqual([]);
    expect(judgeRelay(0)).toMatchObject([{ is: "nothing-looked-at" }]);
  });
});

describe("how many dalbos a try had together", () => {
  it("is as many as it's for: fewer is a fault, naming both, though all else is right", () => {
    expect(judgeTogether(6, 6)).toEqual([]);
    expect(judgeTogether(5, 6)).toMatchObject([
      { is: "nothing-looked-at", what: "5 dalbos were at the store together, and not 6" },
    ]);
  });
});

const NONE = { longestWaitMs: null, longestHoldMs: null };
const usage = (over: Readonly<Record<string, unknown>> = {}) =>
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

describe("the locks' times", () => {
  it("are the longest of any line, and of the tries before", () => {
    const { longest, faults } = locksRead(usage(), NONE);
    expect({ longest, faults }).toEqual({
      longest: { longestWaitMs: 12, longestHoldMs: 77 },
      faults: [],
    });
    const had = { longestWaitMs: 40, longestHoldMs: 60 };
    expect(locksRead(usage(), had).longest).toEqual({ longestWaitMs: 40, longestHoldMs: 77 });
  });

  it("are none, and a fault, where no line was read: never 0 ms", () => {
    const headed = usage({ stdout: "command  lock  waited\nlabel  folder  12 ms\n" });
    expect(locksRead(headed, NONE)).toMatchObject({
      longest: NONE,
      faults: [{ is: "nothing-looked-at" }],
    });
  });

  it("are a fault where the command is refused, as it is where the stores differ", () => {
    const refused = usage({ exit: 1, stderr: "STORE_PARITY" });
    expect(locksRead(refused, NONE)).toMatchObject({ longest: NONE, faults: [{ is: "refused" }] });
  });
});
