import { describe, expect, it } from "vitest";
import type { Words } from "#tests/unit/sliks/words.ts";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { countOf, rx, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `dalbo sliks` (slice-012e, Design 2; SLIKS-01 to SLIKS-06 as units): every message, oldest first,
 * a line under each for each agent it's to; the filters narrowing; a read, nothing written.
 */

const T = "Jan 1 00:00:00 UTC";

const sliks = (fake: Fake, ...words: Words) => cli(fake, "sliks", ...words);

/** Three messages: a request answered, a group message superseded, and a note to nobody. */
const world = async (): Promise<Fake> => {
  const fake = await txWorld("sqlite");
  await tx(fake, "please look", "--to", "cl-rv1");
  await tx(fake, "for you both", "--to", "cl-rv1,devalbo");
  await tx(fake, "a note", "--to", "nobody", "--author", "cl-albo1");
  await rx(fake, "cl-rv1", "--author", "cl-rv1");
  await cli(fake, "label", "cl-vk7/1", "declined", "--reason", "not mine", "--author", "cl-rv1");
  await tx(fake, "instead", "--to", "cl-rv1", "--supersedes", "cl-vk7/2");
  return fake;
};

describe("sliks: every message, oldest first (SLIKS-01, 02, 06)", () => {
  it("each header, its notes, and a line each agent it's to", async () => {
    // Act, Assert
    const at = await world();
    const told = await sliks(at);
    expect(told).toStrictEqual({
      code: 0,
      printed: [
        [
          `  cl-vk7/1 → cl-rv1 @ ${T}: please look  (request)`,
          `    cl-rv1: seen ${T}; declined: not mine`,
          `  cl-vk7/2 → cl-rv1, devalbo @ ${T}: for you both  (superseded by cl-vk7/3)`,
          `    cl-rv1: seen ${T}`,
          "    devalbo: not seen",
          `  cl-albo1/1 → nobody @ ${T}: a note`,
          `  cl-vk7/3 → cl-rv1 @ ${T}: instead  (request)  (supersedes cl-vk7/2)`,
          "    cl-rv1: not seen",
        ].join("\n"),
      ],
    });
  });

  it("answered unseen, by two answers, each named (answers 4 and 17)", async () => {
    // Arrange
    const fake = await txWorld("sqlite");
    await tx(fake, "please look", "--to", "cl-rv1");
    await tx(fake, "one", "--to", "cl-vk7", "--re", "cl-vk7/1", "--author", "cl-rv1");
    await tx(fake, "two", "--to", "cl-vk7", "--re", "cl-vk7/1", "--author", "cl-rv1");

    // Act
    const told = await sliks(fake, "--from", "cl-vk7");
    const [printed] = told.printed;

    // Assert
    expect(printed).toBe(
      `  cl-vk7/1 → cl-rv1 @ ${T}: please look  (request)\n    cl-rv1: not seen; answered by cl-rv1/1, cl-rv1/2`,
    );
  });
});

describe("sliks with none to list (SLIKS-01)", () => {
  it("none: no messages; nothing written", async () => {
    // Arrange
    const fake = await txWorld("sqlite");
    const before = countOf(fake);

    // Act, Assert
    await expect(sliks(fake)).resolves.toStrictEqual({ code: 0, printed: ["no messages"] });
    expect(countOf(fake)).toBe(before);
  });
});

describe("sliks' filters (SLIKS-03 to SLIKS-05)", () => {
  it("--from, --to, --unseen and --owed narrowing", async () => {
    // Arrange
    const fake = await world();
    const firsts = async (...words: Words) => {
      const { printed } = await sliks(fake, ...words);
      return String(printed[0])
        .split("\n")
        .filter((line) => !line.startsWith("    "))
        .map((line) => line.split(" ")[2]);
    };

    // Act, Assert
    await expect(firsts("--from", "cl-albo1")).resolves.toStrictEqual(["cl-albo1/1"]);
    await expect(firsts("--to", "devalbo")).resolves.toStrictEqual(["cl-vk7/2"]);
    await expect(firsts("--to", "cl-rv1", "--unseen")).resolves.toStrictEqual(["cl-vk7/3"]);
    const told = await sliks(fake, "--to", "cl-rv1", "--owed");
    expect(told.printed).toStrictEqual(["no messages"]);

    // Arrange
    await rx(fake, "cl-rv1", "--author", "cl-rv1");

    // Act, Assert
    await expect(firsts("--to", "cl-rv1", "--owed")).resolves.toStrictEqual(["cl-vk7/3"]);
  });

  it.each(["--unseen", "--owed"])("%s without --to: AGENT_REQUIRED, naming --to", async (word) => {
    // Act, Assert
    const fake = await txWorld("sqlite");
    await expect(sliks(fake, word)).resolves.toStrictEqual({
      code: 2,
      printed: [`dalbo: AGENT_REQUIRED: ${word} needs --to: the agent whose messages it means`],
    });
  });

  it("a command of the group still read first", async () => {
    // Act, Assert
    const at = await world();
    const told = await sliks(at, "owed", "cl-rv1");
    expect(told.printed).toStrictEqual(["nothing owed"]);
  });
});
