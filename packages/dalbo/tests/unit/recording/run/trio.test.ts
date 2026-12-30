import { describe, expect, it } from "vitest";
import { agentSchema, JSONL_FS } from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import { pendingText } from "#tests/helpers/locks/pending/pendingText.ts";
import { TRIO_SEEN } from "#tests/helpers/sets/trio.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { PENDING, pendingIn, ranIn } from "#tests/unit/recording/pendingRows.ts";

describe("a run's rows over the trio (slice-003a3, part 5)", () => {
  it("names the JSON store among those a row is missing, and the trio's next write carries it in", async () => {
    // Arrange
    const alone = workspace({ store: "sqlite", seen: TRIO_SEEN });

    // Act
    await cli(alone, "slice", "add", "--name", "one");

    // Assert
    expect(pendingIn(alone)).toMatchObject([
      { fact: { commandName: "slice add" }, missing: [{ shown: "evolu" }, { shown: JSONL_FS }] },
    ]);

    // Arrange
    const trio = workspace({ seen: TRIO_SEEN });
    trio.files.set(PENDING, pendingText(alone, PENDING));

    // Act
    const added = await cli(trio, "slice", "add", "--name", "two");

    // Assert
    const json = await trio.json.open(agentSchema.parse("cl-vk7"));
    await expect(json.list("commandRan")).resolves.toHaveLength(2);
    const twice = ["slice add done", "slice add done"];
    expect([ranIn(trio, "sqlite"), ranIn(trio, "evolu")]).toStrictEqual([twice, twice]);
    expect([added.code, pendingIn(trio)]).toStrictEqual([0, []]);
    expect(trio.printed.join("\n")).toContain(" to sqlite, evolu and json");
  });
});
