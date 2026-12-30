import { type CommandName, commandNameSchema, factIdSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { type Fake, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { tx } from "#tests/helpers/across/txWorld.ts";

/**
 * A write that one store took and the other didn't, met by what's typed next (slice-062g, Designs 8 and 9): SQLite's COMMIT fails once,
 * Evolu having the rows, and the next write finishes it by its note.
 */

const SLICE_ADD = commandNameSchema.parse("slice add");
const TX = commandNameSchema.parse("sliks tx");

const failingOnce = (noted: CommandName): Fake =>
  fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: "cl-vk7",
    noted,
    failingCommit: true,
    failTimes: 1,
  });

/** Each name of a slice that SQLite has. */
const slicesIn = ({ rows }: Fake) =>
  [...rows.sqlite.values()].flatMap(({ fact }) =>
    fact.type === "sliceAdded" ? [fact.sliceName] : [],
  );
/** Each text of a message that SQLite has. */
const messagesIn = ({ rows }: Fake) =>
  [...rows.sqlite.values()].flatMap(({ fact }) =>
    fact.type === "slikWritten" ? [fact.slikText] : [],
  );

/** Another label, that Evolu has and SQLite has lost, as a power cut may leave it: a gap that no note is of. */
const onlyInEvolu = ({ rows: { evolu } }: Fake): void => {
  const label = [...evolu.values()].find(({ fact }) => fact.type === "rowLabelled");
  if (label !== undefined) evolu.set(factIdSchema.parse("labelLostBySqlite00000"), label);
};

const add = (fake: Fake, ...more: readonly ReturnType<typeof String.raw>[]) =>
  cli(fake, "slice", "add", "--name", "first", ...more);

/** `slice add` of the first, stopped. */
const stoppedAdd = async (): Promise<Fake> => {
  const fake = failingOnce(SLICE_ADD);
  await add(fake);
  return fake;
};

const FINISHED =
  /^dalbo: WRITE_FINISHED: your slice add of 00:00 is in every store: sliceAdded slice-001 \S{8} and 1 of its runs\n {2}nothing more was written: run it again if you want another$/u;
const YOURS =
  /^dalbo: your slice add of 00:00 is in every store: sliceAdded slice-001 \S{8} and 1 of its runs$/u;
const THEIRS =
  /^dalbo: cl-vk7's slice add, stopped at 00:00, is finished: sliceAdded slice-001 \S{8} and 1 of its runs$/u;

describe("a slice add that was stopped, typed again by its author", () => {
  it("is stopped once, nothing more written, and typed again it goes on", async () => {
    // Arrange
    const fake = await stoppedAdd();

    // Act
    const second = await add(fake);
    const third = await add(fake);

    // Assert
    expect([second.code, third.code]).toStrictEqual([2, 0]);
    expect(second.printed.join("\n")).toMatch(FINISHED);
    expect(slicesIn(fake)).toStrictEqual(["first", "first"]);
    expect(fake.printedError).toStrictEqual([]);
  });

  it("goes on where it's asked for another, an owner given, and says the line", async () => {
    // Arrange
    const fake = await stoppedAdd();

    // Act
    const second = await add(fake, "--owner", "cl-b");

    // Assert
    expect(second.code).toBe(0);
    expect(slicesIn(fake)).toStrictEqual(["first", "first"]);
    expect(fake.printedError.join("\n")).toMatch(YOURS);
  });

  it("is refused by its own rule first, and has the line too", async () => {
    // Arrange
    const fake = await stoppedAdd();

    // Act
    const second = await add(fake, "--parent", "slice-009");

    // Assert
    expect(second.printed.join("\n")).toContain("SLICE_NOT_FOUND");
    expect(fake.printedError.join("\n")).toContain("slice add");
  });
});

describe("a slice add that was stopped, typed again in a block", () => {
  it("stops the block at its line, and the lines after it aren't run", async () => {
    // Arrange
    const fake = await stoppedAdd();
    const lines = ["dalbo slice add --name first", "dalbo slice add --name after"];

    // Act
    const { code, printed } = await cli(fake, "cmd", "blk-1", ...lines);

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toContain("dalbo: WRITE_FINISHED: your slice add of 00:00");
    expect(slicesIn(fake)).toStrictEqual(["first"]);
  });
});

describe("a slice add that was stopped, met by somebody else", () => {
  it("is finished by the same one of theirs, which goes on, and stops its author once all the same", async () => {
    // Arrange
    const fake = await stoppedAdd();

    // Act
    const others = await add(fake, "--author", "cl-b");

    // Assert
    expect(others.code).toBe(0);
    expect(fake.printedError.join("\n")).toMatch(THEIRS);

    // Act
    const mine = await add(fake);

    // Assert
    expect(mine.printed.join("\n")).toMatch(FINISHED);
  });

  it("is told to its author by another command of theirs, which goes on, and never again", async () => {
    // Arrange
    const fake = await stoppedAdd();
    await add(fake, "--author", "cl-b");
    fake.printedError.splice(0);

    // Act
    await cli(fake, "slice", "assign", "slice-001", "cl-b");
    await cli(fake, "slice", "assign", "slice-001", "cl-c");

    // Assert
    expect(fake.printedError).toHaveLength(1);
    expect(fake.printedError.join("\n")).toMatch(YOURS);
  });
});

describe("a message that was stopped, sent again", () => {
  it("is stopped once, every row of it named on the one line", async () => {
    // Arrange
    const fake = failingOnce(TX);
    await tx(fake, "hello", "--to", "cl-rv1");

    // Act
    const second = await tx(fake, "hello", "--to", "cl-rv1");

    // Assert
    expect(second.code).toBe(2);
    expect(second.printed.join("\n")).toMatch(
      /your sliks tx of 00:00 is in every store: slikWritten [^,]+, slikAddressedTo [^,]+, rowLabelled [^,]+ and 1 of its runs\n/u,
    );
    expect(messagesIn(fake)).toStrictEqual(["hello"]);
  });

  it("is stopped once, and ends, where a row of another write is in one store alone with no note", async () => {
    // Arrange
    const fake = failingOnce(TX);
    await tx(fake, "hello", "--to", "cl-rv1");
    onlyInEvolu(fake);

    // Act
    const second = await tx(fake, "hello", "--to", "cl-rv1");

    // Assert
    expect(second.code).toBe(2);
    expect(second.printed.join("\n")).toMatch(
      /WRITE_FINISHED: your sliks tx of 00:00 is in every store: slikWritten [^,]+, slikAddressedTo [^,]+, rowLabelled /u,
    );
    expect(messagesIn(fake)).toStrictEqual(["hello"]);
  });
});
