import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  commandFreeTextSchema,
  type commandNameSchema,
  mostOf,
  targetsFreeTextSchema,
  type DalboFacts,
  FACTS,
  type FactType,
} from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import { cliWordSchema } from "#src/cli/words.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { memoryStore, joined } from "dalbo-facts/shared-test";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** A command past its brand's most: refused before it runs, and nothing kept ever cut (slice-012a, A4). */

const MOST = mostOf(commandFreeTextSchema);

const TOKEN = `ghp_${"A".repeat(36)}`;

const rowsOf = <K extends FactType<DalboFacts>>(fake: Fake, type: K) =>
  memoryStore({ facts: FACTS, rows: fake.rows.sqlite }, null, {}).list(type);

/** The `commandRan` row of the command named `name`, once a write has drained the pending file. */
const ranOf = async (fake: Fake, name: z.input<typeof commandNameSchema> | null) => {
  await cli(fake, "slice", "add", "--name", "drain");
  const rows = await rowsOf(fake, "commandRan");
  return rows.find(({ commandName }) => commandName === name);
};

describe("a command past the most its row keeps (A4)", () => {
  it("reads the most from the brand", () => {
    // Act, Assert
    expect([MOST, mostOf(targetsFreeTextSchema)]).toStrictEqual([8000, 8000]);
    expect(() => mostOf(cliWordSchema)).toThrow("a brand with no most has none to read");
  });

  it("is refused before it runs, its length and the most said, its row as A2 keeps it", async () => {
    // Arrange
    const fake = workspace({});
    const long = `${"a".repeat(MOST)} ${TOKEN}`;

    // Act, Assert
    const told = await cli(fake, "slices", "--author", "devalbo", long);
    expect(told).toStrictEqual({
      code: 2,
      printed: [
        `dalbo: COMMAND_TOO_LONG: the command is ${(long.length + 32).toLocaleString("en")} characters, and the most is 8,000\n  nothing was run: give a shorter one, or put what's long in a file, and say where`,
      ],
    });

    // Assert
    const row = await ranOf(fake, "slices");
    expect(row).toMatchObject({
      commandTyped: "dalbo slices --author devalbo <withheld>",
      resolvedToCommand: null,
      commandOutcome: "refused",
      refusalCode: "COMMAND_TOO_LONG",
    });
    expect(JSON.stringify(row)).not.toContain(TOKEN);
  });
});

describe("a command a scrub takes past the most (A4)", () => {
  it("runs one at the most, which a scrub takes past it, keeping it as A2 does, never cut", async () => {
    // Arrange
    const fake = workspace({});
    const named = Array.from({ length: 360 }, () => joined("p", "assword=x")).join(" ");

    // Act
    const added = await cli(
      fake,
      "slice",
      "add",
      "--name",
      "one",
      "--because",
      named,
      "--author",
      "devalbo",
    );

    // Assert
    expect(added.code).toBe(0);
    const rows = await rowsOf(fake, "commandRan");
    const row = rows.find(({ commandName }) => commandName === "slice add");
    expect(row).toMatchObject({
      commandTyped: "dalbo slice add --name <withheld> --because <withheld> --author devalbo",
      resolvedToCommand: "dalbo slice add --name <withheld> --because <withheld> --author devalbo",
    });
  });

  it("keeps its name alone when A2's words are past the most too", async () => {
    // Arrange
    const fake = workspace({});
    const relays = Array.from({ length: 480 }, () => joined("--relay=w", "s://a/"));

    // Act, Assert
    const told = await cli(fake, "slices", ...relays);
    expect(told.code).toBe(2);
    await expect(ranOf(fake, "slices")).resolves.toMatchObject({
      commandTyped: "dalbo slices <withheld>",
    });
    const unknown = await cli(fake, "nosuch", ...relays);
    expect(unknown.code).toBe(2);
    await expect(ranOf(fake, null)).resolves.toMatchObject({ commandTyped: "dalbo <withheld>" });
  });
});

describe("a block's lines past the most (A4)", () => {
  it("refuses a block past it before any line runs", async () => {
    // Arrange
    const fake = workspace({});

    // Act
    const ran = await cli(
      fake,
      "cmd",
      "blk-1",
      "dalbo slice add --name one",
      `echo ${"a".repeat(MOST)}`,
    );

    // Assert
    expect(ran.code).toBe(2);
    await expect(rowsOf(fake, "sliceAdded")).resolves.toStrictEqual([]);
    await expect(rowsOf(fake, "runStarted")).resolves.toStrictEqual([]);
  });

  it("keeps lines a scrub took past it as one <withheld>, never cut", async () => {
    // Arrange
    const fake = workspace({});
    const named = Array.from({ length: 700 }, () => joined("p", "assword=x")).join(" ");

    // Act, Assert
    const told = await cli(fake, "cmd", "blk-1", `echo ${named}`);
    expect(told.code).toBe(0);

    // Assert
    const [started] = await rowsOf(fake, "runStarted");
    expect(started?.targetsTyped).toBe("blk-1 -- <withheld>");
  });
});
