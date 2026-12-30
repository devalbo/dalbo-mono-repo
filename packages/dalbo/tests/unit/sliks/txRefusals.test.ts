import { describe, expect, it } from "vitest";
import type { Word, Words } from "./words.ts";
import { countOf, ROOT, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `sliks tx`'s refusals (slice-012d, Design 1; TX-04, TX-07 and TX-10 as units): each alone, in the
 * contract's order, the first named alone, nothing written; and its usage errors, exit 2.
 */

/** A world with cl-rv1's msg 1 to cl-vk7 in it, written as cl-rv1. */
const withTheirs = async (store: Parameters<typeof txWorld>[0]) => {
  const fake = await txWorld(store);
  await tx(fake, "theirs", "--to", "cl-vk7", "--author", "cl-rv1");
  return fake;
};

const refusedWith = async (fake: Awaited<ReturnType<typeof txWorld>>, ...words: Words) => {
  const before = countOf(fake);
  const ran = await tx(fake, ...words);
  expect(countOf(fake)).toBe(before);
  return ran;
};

/** Each refusal: its case, the words, and what it says first (contract, 1 to 6). */
const REFUSALS: readonly (readonly [Word, Words, Word])[] = [
  ["no text", ["--to", "cl-rv1"], "dalbo: TEXT_REQUIRED: no text: give it, or --file"],
  ["a blank text", ["  \n", "--to", "cl-rv1"], "dalbo: TEXT_REQUIRED: no text: give it, or --file"],
  [
    "a file not there",
    ["--file", "/gone.md", "--to", "cl-rv1"],
    "dalbo: TEXT_REQUIRED: no text: no file at /gone.md",
  ],
  [
    "to itself",
    ["hi", "--to", "cl-rv1,cl-vk7"],
    "dalbo: TX_TO_SELF: cl-vk7 sends to others, never to itself",
  ],
  [
    "--asks to nobody",
    ["hi", "--to", "nobody", "--asks"],
    "dalbo: ASKS_NOBODY: --asks asks somebody: give --to the agents asked",
  ],
  [
    "--re naming none",
    ["hi", "--to", "cl-rv1", "--re", "cl-rv1/9"],
    "dalbo: SLIK_NOT_FOUND: no message cl-rv1/9 in the store",
  ],
  [
    "--supersedes naming none",
    ["hi", "--to", "cl-rv1", "--supersedes", "nope"],
    "dalbo: SLIK_NOT_FOUND: no message nope in the store",
  ],
  [
    "--supersedes another's",
    ["hi", "--to", "cl-rv1", "--supersedes", "cl-rv1/1"],
    "dalbo: SLIK_NOT_YOURS: cl-rv1/1 is cl-rv1's: a message supersedes its writer's own alone",
  ],
  [
    "a label not the repo's",
    ["hi", "--to", "cl-rv1", "--label", "nope"],
    "dalbo: LABEL_UNKNOWN: nope: it isn't one of the repo's labels",
  ],
  [
    "a label not said at entry",
    ["hi", "--to", "cl-rv1", "--label", "accepted"],
    "dalbo: LABEL_NOT_AT_ENTRY: accepted isn't said as a message is written: give nit, smell, wish, finding\n  another wanted is a wish",
  ],
];

describe("each refusal alone, nothing written (TX-04)", () => {
  it.each(REFUSALS)("%s", async (_name, words, said) => {
    // Act
    const fake = await withTheirs("sqlite");
    const ran = await refusedWith(fake, ...words);

    // Assert
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n").startsWith(said)).toBe(true);
  });

  it("a text over 64,000 code points, given by a file, saying its length", async () => {
    // Arrange
    const fake = await txWorld("sqlite");
    fake.files.set("/long.md", "😀".repeat(64_001));

    // Act, Assert
    await expect(refusedWith(fake, "--file", "/long.md", "--to", "cl-rv1")).resolves.toStrictEqual({
      code: 2,
      printed: ["dalbo: TEXT_TOO_LONG: the text is 64,001 characters, over 64,000"],
    });

    // Arrange
    fake.files.set("/most.md", "😀".repeat(64_000));

    // Act, Assert
    const told = await tx(fake, "--file", "/most.md", "--to", "cl-rv1");
    expect(told.code).toBe(0);
  });
});

describe("the writer's box imported (TX-07)", () => {
  const BOX = `${ROOT}/sliks/messages/by-cl-vk7`;

  it("refuses a box with a message the store has no row for, naming the first", async () => {
    // Arrange
    const fake = await txWorld("trio");
    fake.files.set(`${BOX}/msg-12.md`, "old");
    fake.files.set(`${BOX}/msg-3.md`, "old");
    fake.files.set(`${BOX}/inbox.md`, "not a message");

    // Act, Assert
    await expect(refusedWith(fake, "hi", "--to", "cl-rv1")).resolves.toStrictEqual({
      code: 2,
      printed: [
        "dalbo: BOX_NOT_IMPORTED: cl-vk7's box holds msg-3.md, and the store has no row for it\n  its messages are imported first (slice-012f)",
      ],
    });
  });

  it("takes no box, a box whose messages all have rows, and any box with no JSON store", async () => {
    // Arrange
    const fake = await txWorld("trio");

    // Act, Assert
    const told = await tx(fake, "first", "--to", "cl-rv1");
    expect(told.code).toBe(0);

    // Arrange
    // the page as the records' files hold it: the fake keeps the JSON store's apart
    fake.files.set(`${BOX}/msg-1.md`, "first");

    // Act, Assert
    const second = await tx(fake, "second", "--to", "cl-rv1");
    expect(second.code).toBe(0);

    // Arrange
    const bare = await txWorld("sqlite");
    bare.files.set(`${BOX}/msg-1.md`, "old");

    // Act, Assert
    const first = await tx(bare, "hi", "--to", "cl-rv1");
    expect(first.code).toBe(0);
  });
});

describe("the first refusal of the order alone (TX-10)", () => {
  it("names the earlier of two faults, every pair in order", async () => {
    // Arrange
    const fake = await withTheirs("trio");
    fake.files.set(`${ROOT}/sliks/messages/by-cl-vk7/msg-7.md`, "old");

    // Act
    const firstOf = async (...words: Words) => {
      const refused = await refusedWith(fake, ...words);
      return refused.printed[0]?.split(":")[1]?.trim();
    };

    // Assert
    await expect(firstOf("--to", "cl-vk7")).resolves.toBe("TEXT_REQUIRED");
    await expect(firstOf("hi", "--to", "cl-vk7", "--re", "x/1")).resolves.toBe("TX_TO_SELF");
    await expect(firstOf("hi", "--to", "nobody", "--asks", "--re", "x/1")).resolves.toBe(
      "ASKS_NOBODY",
    );
    await expect(firstOf("hi", "--to", "cl-rv1", "--re", "x/1", "--label", "nope")).resolves.toBe(
      "SLIK_NOT_FOUND",
    );
    await expect(firstOf("hi", "--to", "cl-rv1", "--label", "nope")).resolves.toBe(
      "BOX_NOT_IMPORTED",
    );
  });
});

describe("usage errors, exit 2, nothing written (Design 1)", () => {
  it("--asks with --for-the-record, and a text with --file", async () => {
    // Arrange
    const fake = await txWorld("sqlite");

    // Act
    const both = await refusedWith(fake, "hi", "--to", "cl-rv1", "--asks", "--for-the-record");

    // Assert
    expect(both.code).toBe(2);
    expect(both.printed.join("\n")).toContain(
      '"--asks" and "--for-the-record" cannot be used together.',
    );

    // Act, Assert
    const refused = await refusedWith(fake, "hi", "--file", "/x.md", "--to", "cl-rv1");
    expect(refused.code).toBe(2);
  });
});
