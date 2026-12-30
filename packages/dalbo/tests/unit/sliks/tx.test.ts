import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "dalbo-store-json";
import { ROOT, rowsOf, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `sliks tx` sending (slice-012d, Design 1; TX-01 to TX-03, TX-06, TX-08 and TX-09 as units): each
 * message numbered, its rows in one write, its lines printed; what's a request, and what isn't.
 */

const HEADER = "@ Jan 1 00:00:00 UTC";

const labelsOf = (fake: Awaited<ReturnType<typeof txWorld>>) =>
  rowsOf(fake, "rowLabelled").map((row) => [row["label"], row["labelledAtEntry"]]);

describe("a message to one agent (TX-01)", () => {
  it("is numbered next, its header and a poll line printed; no page line with no JSON store", async () => {
    // Arrange
    const fake = await txWorld("sqlite");

    // Act, Assert
    await expect(tx(fake, "hello\n\nthe body", "--to", "cl-rv1")).resolves.toStrictEqual({
      code: 0,
      printed: [`cl-vk7 → cl-rv1 ${HEADER} [msg 1]: hello\n  poll cl-rv1`],
    });
    const told = await tx(fake, "again", "--to", "cl-rv1");
    expect(told.printed[0]).toMatch(/\[msg 2\]: again/u);
    expect(
      rowsOf(fake, "slikWritten").map((row) => [row["slikNumber"], row["slikText"]]),
    ).toStrictEqual([
      [1, "hello\n\nthe body"],
      [2, "again"],
    ]);
  });

  it("is numbered after its own writer's messages alone", async () => {
    // Arrange
    const fake = await txWorld("sqlite");
    await tx(fake, "theirs", "--to", "cl-vk7", "--author", "cl-rv1");
    await tx(fake, "theirs again", "--to", "cl-vk7", "--author", "cl-rv1");

    // Act, Assert
    const told = await tx(fake, "mine", "--to", "cl-rv1");
    expect(told.printed[0]).toMatch(/\[msg 1\]: mine/u);
  });
});

describe("a message's page, and its text from a file (TX-01)", () => {
  it("writes its page with a JSON store, and prints where", async () => {
    // Arrange
    const fake = await txWorld("trio");

    // Act
    const ran = await tx(fake, "hello", "--to", "cl-rv1");

    // Assert
    expect(ran.printed[0]).toContain("\n  sliks/messages/by-cl-vk7/msg-1.md on records\n");
    const page = jsonPathSchema.parse(`${ROOT}/sliks/messages/by-cl-vk7/msg-1.md`);
    expect(fake.json.files.get(page)).toContain("hello");
  });

  it("reads its text from a file, the folder it's run in first", async () => {
    // Arrange
    const fake = await txWorld("sqlite");
    fake.files.set("/repo/packages/p/words.md", "from a file\nits body");

    // Act, Assert
    const told = await tx(fake, "--file", "words.md", "--to", "cl-rv1");
    expect(told.printed[0]).toMatch(/\]: from a file\n/u);

    // Arrange
    fake.files.set("/elsewhere/words.md", "from afar");

    // Act, Assert
    const fromFile = await tx(fake, "--file", "/elsewhere/words.md", "--to", "cl-rv1");
    expect(fromFile.code).toBe(0);
  });
});

describe("whom it's to (TX-02, TX-09)", () => {
  it("to two, a group: a poll line each, a row each, never a request", async () => {
    // Arrange
    const fake = await txWorld("sqlite");

    // Act
    const ran = await tx(fake, "news", "--to", "cl-rv1,cl-albo1");

    // Assert
    expect(ran.printed[0]).toBe(
      `cl-vk7 → cl-rv1, cl-albo1 ${HEADER} [msg 1]: news\n  poll cl-rv1\n  poll cl-albo1`,
    );
    expect(rowsOf(fake, "slikAddressedTo").map((row) => row["toAgent"])).toStrictEqual([
      "cl-rv1",
      "cl-albo1",
    ]);
    expect(labelsOf(fake)).toStrictEqual([]);
  });

  it("to nobody, no poll line and no row", async () => {
    // Arrange
    const fake = await txWorld("sqlite");

    // Act, Assert
    const told = await tx(fake, "a note", "--to", "nobody");
    expect(told.printed).toStrictEqual([`cl-vk7 → nobody ${HEADER} [msg 1]: a note`]);
    expect(rowsOf(fake, "slikAddressedTo")).toStrictEqual([]);
  });
});

describe("a request to two (TX-02, TX-09)", () => {
  it("--asks to two: a direct request to each, numbered in turn, each naming the other", async () => {
    // Arrange
    const fake = await txWorld("sqlite");

    // Act, Assert
    const told = await tx(fake, "please", "--to", "cl-rv1,cl-albo1", "--asks");
    expect(told.printed).toStrictEqual([
      [
        `cl-vk7 → cl-rv1 ${HEADER} [msg 1, also asked of cl-albo1]: please`,
        "  poll cl-rv1",
        `cl-vk7 → cl-albo1 ${HEADER} [msg 2, also asked of cl-rv1]: please`,
        "  poll cl-albo1",
      ].join("\n"),
    ]);
    expect(labelsOf(fake)).toStrictEqual([
      ["request", true],
      ["request", true],
    ]);
  });
});

describe("a request (TX-03, TX-08)", () => {
  it("a direct message answering nothing is one, labelled as it's written", async () => {
    // Arrange
    const fake = await txWorld("sqlite");

    // Act
    await tx(fake, "do this", "--to", "cl-rv1");

    // Assert
    expect(labelsOf(fake)).toStrictEqual([["request", true]]);
  });

  it("--for-the-record is none; --re is none unless --asks", async () => {
    // Arrange
    const fake = await txWorld("sqlite");

    // Act
    await tx(fake, "fyi", "--to", "cl-rv1", "--for-the-record");
    await tx(fake, "re that", "--to", "cl-rv1", "--re", "cl-vk7/1");

    // Assert
    expect(labelsOf(fake)).toStrictEqual([]);

    // Act
    await tx(fake, "re, asking", "--to", "cl-rv1", "--re", "cl-vk7/1", "--asks");

    // Assert
    expect(labelsOf(fake)).toStrictEqual([["request", true]]);
  });

  it("--label one of the four goes on as written; to one agent, a request too", async () => {
    // Arrange
    const fake = await txWorld("sqlite");

    // Act
    await tx(fake, "a nit", "--to", "cl-rv1", "--label", "nit");
    await tx(fake, "noted", "--to", "nobody", "--label", "finding");

    // Assert
    expect(labelsOf(fake)).toStrictEqual([
      ["request", true],
      ["nit", true],
      ["finding", true],
    ]);
  });
});

describe("--re and --supersedes (TX-06)", () => {
  it("each a relation row, by <writer>/<n> or by id; the old message stays", async () => {
    // Arrange
    const fake = await txWorld("sqlite");

    // Act
    await tx(fake, "first", "--to", "cl-rv1");

    // Arrange
    const first = [...fake.rows.sqlite.entries()].find(
      ([, row]) => row.fact.type === "slikWritten",
    );

    // Act
    const ran = await tx(
      fake,
      "second",
      "--to",
      "cl-rv1",
      "--re",
      "cl-vk7/1",
      "--supersedes",
      String(first?.[0]),
    );

    // Assert
    expect(ran.printed[0]).toMatch(/\[msg 2, re cl-vk7 msg 1, supersedes cl-vk7 msg 1\]/u);
    expect(
      rowsOf(fake, "slikRelatesTo").map((row) => [row["relation"], row["toSlikId"]]),
    ).toStrictEqual([
      ["re", first?.[0]],
      ["supersedes", first?.[0]],
    ]);
    expect(rowsOf(fake, "slikWritten")).toHaveLength(2);
  });
});
