import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { filePathSchema, storeFolderSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { nodeContext } from "#src/adapters/node.ts";
import { judgedStoreOf } from "#src/facts/layout/version.ts";
import { JSON_CHOICE, trioAt } from "#tests/unit/adapters/facts/given.ts";

describe("nodeContext, the JSON store's words", () => {
  it("says what the JSON store says of a torn line on stderr, in dalbo's words (slice-003a3)", async () => {
    // Arrange
    const folder = tempFolder("dalbo-node-json-");
    const store = storeFolderSchema.parse(join(folder, "store"));
    await mkdir(store);
    await mkdir(join(folder, "records", "store", "agents"), { recursive: true });
    await writeFile(join(folder, "records", "store", "agents", "agents.log.jsonl"), "{");
    const trio = trioAt(filePathSchema.parse(join(folder, "records")));
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const ctx = nodeContext({ HOME: "/home/me", NO_COLOR: "1" });
    const judged = judgedStoreOf(store, { is: "current" }, trio);
    const opened = await ctx.facts.open(judged, JSON_CHOICE);

    // Act
    await opened.list("agentAdded");

    // Assert
    expect(write).toHaveBeenCalledWith(
      "dalbo: store/agents/agents.log.jsonl: its last line was torn, a write stopped partway; dropped (1 bytes)\n",
    );
    write.mockRestore();
  });
});
