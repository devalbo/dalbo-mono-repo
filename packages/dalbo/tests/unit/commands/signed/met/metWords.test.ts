import { type Agent, agentSchema, commandNameSchema, type FactId } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { type Met, type Note, noteSchema } from "dalbo-store-interface";
import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { metSaid } from "#src/commands/signed/met/metSaid.ts";
import { metLine, type SaidTo } from "#src/commands/signed/met/metWords.ts";
import { fakeContext } from "#tests/helpers/fakeContext.ts";

/** What's said of a write that was stopped, and to whom (slice-062g, Design 9). */

const ME = agentSchema.parse("cl-vk7");
const THEM = agentSchema.parse("cl-b");
const FACT = sliceAddedFact({});
const ID = idOf(FACT, THEM);
const SHORT = ID.slice(0, 8);
const ROW = { type: "sliceAdded", id: ID, author: THEM };
const RUN = { type: "commandRan", id: idOf(FACT, ME), author: THEM };

const GOING = noteSchema.parse({
  format: 1,
  name: "20261229t162100-3f9ab2c1",
  command: "slice add",
  by: THEM,
  at: "2026-12-29T16:21:09.000Z",
  process: 71,
  dalbo: "0123456789abcdef0123456789abcdef01234567",
  is: "going",
  rows: [ROW, RUN],
  into: ["sqlite", "evolu", "jsonl-fs"],
});
const lackedIn = (...stores: readonly ReturnType<typeof String.raw>[]): Note =>
  noteSchema.parse({
    ...GOING,
    is: "ended",
    lacking: stores.map((notIn) => ({ row: ROW, notIn })),
  });
const nothing = () => {
  // none of it's asked for here
};
const WAITING: Met = { is: "waits-for-its-author", note: lackedIn("evolu") };
const ROWS = new Map<FactId, typeof FACT>([[ID, FACT]]);
const NO_ROWS = new Map<FactId, typeof FACT>();

/** The line of it as `me` is told it, in a list; none where there's no line. */
const said = (met: Met, me: Agent, rows: SaidTo["rows"]) =>
  [metLine(met, { me, rows })]
    .filter((line) => line !== null)
    .map((line) => formatMessage(line, { quotes: false }));

describe("the line of a write that was stopped, and is in every store", () => {
  it("names the row as `facts copy` does, and counts its author's runs", () => {
    // Act, Assert
    expect(said({ is: "finished", note: GOING }, ME, ROWS)).toStrictEqual([
      `dalbo: cl-b's slice add, stopped at 16:21, is finished: sliceAdded slice-001 ${SHORT} and 1 of its runs`,
    ]);
    expect(said({ is: "was-finished", note: GOING }, THEM, ROWS)).toStrictEqual([
      `dalbo: your slice add of 16:21 is in every store: sliceAdded slice-001 ${SHORT} and 1 of its runs`,
    ]);
  });

  it("names by its kind and id one that couldn't be read back", () => {
    // Act, Assert
    expect(said({ is: "finished", note: GOING }, THEM, NO_ROWS)).toStrictEqual([
      `dalbo: your slice add of 16:21 is in every store: sliceAdded ${SHORT} and 1 of its runs`,
    ]);
  });

  it("counts none, where no run was waiting", () => {
    // Arrange
    const note = noteSchema.parse({ ...GOING, rows: [ROW] });

    // Act, Assert
    expect(said({ is: "finished", note }, ME, ROWS)).toStrictEqual([
      `dalbo: cl-b's slice add, stopped at 16:21, is finished: sliceAdded slice-001 ${SHORT}`,
    ]);
  });

  it("is of its runs alone, where nothing else was being written", () => {
    // Arrange
    const note = noteSchema.parse({ ...GOING, rows: [RUN] });

    // Act, Assert
    expect(said({ is: "finished", note }, ME, ROWS)).toStrictEqual([
      "dalbo: cl-b's slice add, stopped at 16:21, is finished: 1 of its runs",
    ]);
  });

  it("is none for one that the refusal says", () => {
    // Act, Assert
    expect(said({ is: "finished-its-own", note: GOING }, THEM, ROWS)).toStrictEqual([]);
  });
});

describe("the line of a write that was stopped, and isn't in every store yet", () => {
  it("says where it isn't, each store once, and who finishes it", () => {
    // Arrange
    const note = lackedIn("evolu", "sqlite", "evolu");

    // Act, Assert
    expect(said({ is: "waits-for-its-author", note }, ME, ROWS)).toStrictEqual([
      "dalbo: cl-b's slice add, stopped at 16:21, isn't in evolu and sqlite yet: cl-b's next write finishes it, or: pnpm dalbo facts copy --author cl-b",
    ]);
  });

  it("says every store it was for, where its note doesn't say which lack it", () => {
    // Act, Assert
    expect(said({ is: "waits-for-its-author", note: GOING }, ME, ROWS)).toStrictEqual([
      "dalbo: cl-b's slice add, stopped at 16:21, isn't in sqlite and evolu and jsonl-fs yet: cl-b's next write finishes it, or: pnpm dalbo facts copy --author cl-b",
    ]);
  });

  it("says that the next write finishes it, where a read met it", () => {
    // Act, Assert
    expect(said({ is: "next-write-finishes", note: GOING }, ME, ROWS)).toStrictEqual([
      "dalbo: cl-b's slice add, stopped at 16:21, isn't in every store yet: the next write finishes it",
    ]);
  });
});

const cannotBeRead = () => Promise.reject(new Error("not a database"));

/** What's printed of one that waits for cl-b, by `me` running `command`. */
const printedBy = async (command: ReturnType<typeof String.raw>, me: Agent) => {
  const fake = fakeContext({});
  const recording = {
    command: commandNameSchema.parse(command),
    startedAt: FACT.atTime,
    refused: nothing,
    found: nothing,
    placed: nothing,
    joining: () => Promise.reject(new Error("nothing is written here")),
  };
  await metSaid({ ...fake.ctx, recording }, { everyRowOf: cannotBeRead }, { all: [WAITING], me });
  return fake.printedError;
};

describe("one that waits for its author", () => {
  it.each(["poll", "status"])(
    "is said by %s to anybody, though no row can be read",
    async (command) => {
      // Act, Assert
      await expect(printedBy(command, ME)).resolves.toHaveLength(1);
    },
  );

  it("is said by any command of its author's", async () => {
    // Act, Assert
    await expect(printedBy("slices", THEM)).resolves.toHaveLength(1);
  });

  it("isn't said to somebody else by a command that keeps no run of itself", async () => {
    // Arrange
    const fake = fakeContext({});

    // Act
    await metSaid(fake.ctx, { everyRowOf: cannotBeRead }, { all: [WAITING], me: ME });

    // Assert
    expect(fake.printedError).toStrictEqual([]);
  });

  it("isn't said by another command to somebody else", async () => {
    // Act, Assert
    await expect(printedBy("slices", ME)).resolves.toStrictEqual([]);
  });
});
