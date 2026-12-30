import { describe, expect, it } from "vitest";
import type { Words } from "#tests/unit/sliks/words.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { cli } from "#tests/helpers/cli.ts";
import { countOf, rowsOf, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `poll` (slice-012d, Design 7; the contract's answers 1 and 17): the four parts under their
 * headings, a blank line between blocks, the new messages marked seen; with nothing to do, one line.
 */

const poll = (fake: Fake, ...words: Words) => cli(fake, "poll", ...words);

/** cl-rv1's request to cl-vk7, cl-vk7 started as itself. */
const asked = async () => {
  const fake = await txWorld("sqlite", "cl-vk7");
  await tx(fake, "please look", "--to", "cl-vk7", "--author", "cl-rv1");
  return fake;
};

const RESPOND =
  '  respond: dalbo label cl-rv1/1 accepted | declined --reason "<why>" | questioned [--reason "<why>"]';

const FIRST = [
  "## new",
  "pong: 1 new",
  "🦋 cl-rv1 → cl-vk7 @ Jan 1 00:00:00 UTC [msg 1]: please look",
  "",
  "## To",
  "",
  "- 🐠 cl-vk7: not seen",
  RESPOND,
  "",
  "respond to each request, do what they ask, send on what follows",
  "",
  "## owed",
  "nothing owed",
  "",
  "## receipts",
  "no news on what you sent",
  "",
  "## your slices",
  "no change to your slices",
].join("\n");

const AGAIN = [
  "## new",
  "pong: nothing new",
  "",
  "## owed",
  "  cl-rv1/1 @ Jan 1 00:00:00 UTC: please look",
  "",
  "## receipts",
  "no news on what you sent",
  "",
  "## your slices",
  "no change to your slices",
].join("\n");

describe("poll, its four parts (POLL-01, as a unit)", () => {
  it("each under its heading, in order, the new message marked seen", async () => {
    // Arrange
    const fake = await asked();

    // Act, Assert
    await expect(poll(fake, "cl-vk7")).resolves.toStrictEqual({ code: 0, printed: [FIRST] });
    expect(rowsOf(fake, "slikSeen")).toStrictEqual([
      expect.objectContaining({ seenByAgent: "cl-vk7" }),
    ]);
  });

  it("with --self, its line first, then a blank line, then the parts", async () => {
    // Arrange
    const fake = await asked();

    // Act, Assert
    await expect(poll(fake, "--self")).resolves.toStrictEqual({
      code: 0,
      printed: ["--self is cl-vk7, from DALBO_CLANKER", `\n${FIRST}`],
    });
  });

  it("a request owed and nothing else new: the parts, never the one line (POLL-06)", async () => {
    // Arrange
    const fake = await asked();
    await poll(fake, "cl-vk7");

    // Act, Assert
    await expect(poll(fake, "cl-vk7")).resolves.toStrictEqual({ code: 0, printed: [AGAIN] });
  });
});

describe("poll with nothing to do (POLL-04, as a unit)", () => {
  it("none ever seen: the one line says so, nothing written", async () => {
    // Arrange
    const fake = await txWorld("sqlite", "cl-vk7");
    const before = countOf(fake);

    // Act, Assert
    await expect(poll(fake, "--self")).resolves.toStrictEqual({
      code: 0,
      printed: ["--self is cl-vk7, from DALBO_CLANKER", "nothing new for cl-vk7, none seen yet"],
    });
    expect(countOf(fake)).toBe(before);
  });

  it("the last message seen, by its writer and number", async () => {
    // Arrange
    const fake = await asked();
    await poll(fake, "cl-vk7");
    await tx(fake, "done", "--to", "cl-rv1", "--re", "cl-rv1/1");

    // Act, Assert
    await expect(poll(fake, "cl-vk7")).resolves.toStrictEqual({
      code: 0,
      printed: ["nothing new for cl-vk7 since cl-rv1/1"],
    });
  });
});

describe("poll --exit-code (POLL-05, as a unit)", () => {
  it("1 with something to do, 0 with nothing", async () => {
    // Arrange
    const fake = await asked();

    // Act, Assert
    const told = await poll(fake, "cl-vk7", "--exit-code");
    expect(told.code).toBe(1);

    // Arrange
    await tx(fake, "done", "--to", "cl-rv1", "--re", "cl-rv1/1");

    // Act, Assert
    const after = await poll(fake, "cl-vk7", "--exit-code");
    expect(after.code).toBe(0);
  });

  it("2 when it's refused", async () => {
    // Arrange
    const fake = await asked();

    // Act, Assert
    const told = await poll(fake, "cl-rv1", "--exit-code");
    expect(told.code).toBe(2);
  });

  it("neither an agent nor --self: AGENT_REQUIRED, 2, nothing written", async () => {
    // Arrange
    const fake = await asked();
    const before = countOf(fake);

    // Act, Assert
    await expect(poll(fake, "--exit-code")).resolves.toStrictEqual({
      code: 2,
      printed: [
        "dalbo: AGENT_REQUIRED: poll needs an agent: name one, or --self\n  did you mean: dalbo poll --self",
      ],
    });
    expect(countOf(fake)).toBe(before);
  });
});

describe("poll --check (POLL-09, as a unit)", () => {
  it("shows the parts and marks nothing seen: the next poll shows the message again", async () => {
    // Arrange
    const fake = await asked();

    // Act, Assert
    await expect(poll(fake, "cl-vk7", "--check")).resolves.toStrictEqual({
      code: 0,
      printed: [FIRST],
    });
    expect(rowsOf(fake, "slikSeen")).toStrictEqual([]);
    const told = await poll(fake, "cl-vk7");
    expect(told.printed).toStrictEqual([FIRST]);
  });
});
