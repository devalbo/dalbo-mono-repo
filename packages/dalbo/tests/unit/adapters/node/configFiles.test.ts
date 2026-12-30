import { chmod } from "node:fs/promises";
import { fileTextSchema, storeFolderSchema, jsonRootSchema } from "dalbo-facts";
import { jsonPathSchema } from "dalbo-store-json";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { nodeConfigFiles } from "#src/adapters/node/configFiles.ts";
import { nodeFileOps } from "#src/adapters/node/fileOps.ts";
import { configFileTextSchema } from "#src/workspace/config.contract.ts";
import { configFilesAt } from "#src/workspace/workspaceConfig.ts";

/** The workspace's config and its copy, on Node's files (slice-043); `tests/integration/pairs/` holds it and the fake to one set of cases. */

const TEXT = configFileTextSchema.parse("{}");
const placed = () => {
  const root = jsonRootSchema.parse(tempFolder("dalbo-config-"));
  return { root, ...configFilesAt({ root, folder: storeFolderSchema.parse(root) }) };
};

describe("Node's config files", () => {
  it("keep a copy whole, making its folder, and find it with when it was written", async () => {
    // Arrange
    const { backup } = placed();

    // Act, Assert
    await expect(nodeConfigFiles.found(backup)).resolves.toStrictEqual({ is: "absent" });
    await nodeConfigFiles.keep(backup, TEXT);
    await nodeConfigFiles.keep(backup, TEXT);
    const found = await nodeConfigFiles.found(backup);
    expect(found).toMatchObject({ is: "text", text: "{}" });
    expect(found).toHaveProperty("writtenAt", expect.stringMatching(/^\d{4}-.*Z$/u));
  });

  it("say one that can't be read, and leave nothing behind a copy that can't be written", async () => {
    // Arrange
    const { root, file, backup } = placed();
    await nodeFileOps.writeWhole(jsonPathSchema.parse(`${file}/inside`), fileTextSchema.parse(""));
    const found = await nodeConfigFiles.found(file);

    // Act, Assert
    expect(found.is).toBe("not-read");
    expect(found).toHaveProperty("why", expect.stringContaining("EISDIR"));
    await chmod(root, 0o500);
    await expect(nodeConfigFiles.keep(backup, TEXT)).rejects.toThrow("EACCES");
    await chmod(root, 0o700);
    await expect(nodeConfigFiles.found(backup)).resolves.toStrictEqual({ is: "absent" });
    await expect(nodeFileOps.list(jsonPathSchema.parse(root))).resolves.toStrictEqual([
      `${file}/inside`,
    ]);
  });
});
