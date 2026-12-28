import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { judgeAfterKill, judgeKilled, judgeSends } from "../../../stress/judging/judged.ts";
import {
  afterRunsSchema,
  killedTriedSchema,
  ranSchema,
  sendsTriedSchema,
} from "../../../stress/judging/judged.contract.ts";

/** DAILY-01b (slice-031e): each thing a stress case looks for, given to what judges its try, fails it. */

type RanTyped = z.input<typeof ranSchema>;
type Held = z.input<typeof sendsTriedSchema>["before"][number];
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
const SENDS = {
  ran: [run("sliks tx one"), run("sliks tx two")],
  asked: [
    { by: "cl-b", words: "one" },
    { by: "cl-b", words: "two" },
  ],
  before: [sent("cl-b", "first", 1)],
  held: { sqlite: [ONE, TWO], evolu: [TWO, ONE] },
};
/** Each store's name, and what it has. */
const heldOf = (held: Readonly<Record<PropertyKey, unknown>>) =>
  Object.entries(held).map(([store, has]) => ({ store, has }));
const sends = (
  over: Partial<Record<"ran" | "asked", unknown>> & {
    readonly held?: Parameters<typeof heldOf>[0];
  } = {},
) => {
  const { held, ...rest } = { ...SENDS, ...over };
  return judgeSends(sendsTriedSchema.parse({ ...rest, held: heldOf(held) })).map(({ is, store }) =>
    store === null ? is : `${is} in ${store}`,
  );
};

describe("a try of sends at once", () => {
  it("is right with each message once, each number once, whatever the order, and by two authors", () => {
    expect(sends()).toEqual([]);
    const theirs = sent("cl-c", "one", 2);
    expect(
      sends({
        asked: [...SENDS.asked, { by: "cl-c", words: "one" }],
        held: { sqlite: [ONE, TWO, theirs], evolu: [theirs, ONE, TWO] },
      }),
    ).toEqual([]);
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
    expect(sends({ held: { ...SENDS.held, sqlite } }).toSorted()).toEqual(faults);
  });

  it("fails on a message every store lost, and a number twice in every store, the stores agreeing", () => {
    expect(sends({ held: { sqlite: [ONE], evolu: [ONE] } })).toEqual([
      "lost in sqlite",
      "lost in evolu",
    ]);
    const twice = [ONE, sent("cl-b", "two", 2)];
    expect(sends({ held: { sqlite: twice, evolu: twice } })).toEqual([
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
    expect(sends({ ran: [SENDS.ran[0], ranAs("slices", over)] })).toEqual([fault]);
  });

  it("each say so, and which it was", () => {
    const ran = [ranAs("sliks tx one", { exit: 1 }), ranAs("sliks tx two", { exit: 1 })];
    const given = sendsTriedSchema.parse({
      ...SENDS,
      ran,
      held: heldOf(SENDS.held),
    });
    const words = judgeSends(given).map(({ what }) => what);
    expect(words).toHaveLength(2);
    expect(words[0]).toContain("sliks tx one");
    expect(words[1]).toContain("sliks tx two");
  });

  it.each([
    ["no store", { held: {} }],
    ["no command", { ran: [] }],
    ["no message", { asked: [], held: { sqlite: [] } }],
  ])("aren't right with %s looked at", (_name, over) => {
    expect(sends(over)).toEqual(["nothing-looked-at"]);
  });
});

const OK = run("slices");
const PARITY = ranAs("slices", { exit: 1, stderr: "dalbo: the stores differ\nSTORE_PARITY\n" });
const LOCKED = ranAs("slices", { exit: 1, stderr: "STORE_LOCKED" });
const after = (slices: unknown, copied: unknown = null, write: unknown = OK) =>
  judgeAfterKill(afterRunsSchema.parse({ slices, copied, write }));

describe("what comes after a kill", () => {
  it("worked, or did once facts copy, which it names, had run", () => {
    expect(after(OK)).toEqual({ is: "worked" });
    const worked = { is: "worked-by-its-advice", code: "STORE_PARITY" };
    expect(after(PARITY, { copy: OK, slices: OK })).toEqual(worked);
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
    expect(after(slices, copied, write)).toMatchObject({ is: "broken" });
  });

  it("is broken with the words of the command that failed", () => {
    expect(JSON.stringify(after(LOCKED))).toContain("STORE_LOCKED");
  });
});

const WORKED: unknown = { is: "worked" };
type KilledHeld = z.input<typeof killedTriedSchema>["held"][number];
const killedThen = (
  how: unknown,
  held: Readonly<Partial<Record<KilledHeld["store"], KilledHeld["rows"]>>>,
) =>
  judgeKilled(
    killedTriedSchema.parse({
      after: how,
      whole: 3,
      held: Object.entries(held).map(([store, rows]) => ({ store, rows })),
    }),
  ).map(({ is, store }) => (store === null ? is : `${is} in ${store}`));
const killed = (held: Parameters<typeof killedThen>[1]) => killedThen(WORKED, held);

describe("a killed writer's try", () => {
  it("is right with its write whole, or not there, in every store", () => {
    expect(killed({ sqlite: 3, evolu: 3 })).toEqual([]);
    expect(killed({ sqlite: 0, evolu: 0 })).toEqual([]);
    expect(killedThen({ is: "worked-by-its-advice", code: "STORE_PARITY" }, { sqlite: 3 })).toEqual(
      [],
    );
  });

  it("fails on a slice half there, or more than there", () => {
    expect(killed({ sqlite: 2, evolu: 2 })).toEqual([
      "half-there in sqlite",
      "half-there in evolu",
    ]);
    expect(killed({ sqlite: 4 })).toEqual(["half-there in sqlite"]);
  });

  it("fails where it's whole in one store and not there in another", () => {
    expect(killed({ sqlite: 3, evolu: 0 })).toEqual(["stores-differ"]);
  });

  it("fails where nothing worked after, though it's whole, and where no store was looked at", () => {
    expect(killedThen({ is: "broken", printed: "STORE_LOCKED" }, { sqlite: 3 })).toEqual([
      "broken",
    ]);
    expect(killed({})).toEqual(["nothing-looked-at"]);
  });
});
