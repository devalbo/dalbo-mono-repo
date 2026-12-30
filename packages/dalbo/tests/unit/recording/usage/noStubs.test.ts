import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OWN_FOLDERS } from "#src/workspace/shipped/ownFolders.ts";

/** Done, a contract has no stub left (slice-033a): each of its stubs' bodies throws `notBuilt`. */

const TOP = join(import.meta.dirname, "../../../../../..");
/** Each package of dalbo's own but the brands', whose `notBuilt` it is. */
const FOLDERS = OWN_FOLDERS.filter((folder) => folder !== "packages/brands");

describe("no stub left in src/", () => {
  it.each(FOLDERS)("calls notBuilt nowhere, in %s", (folder) => {
    // Arrange
    const src = join(TOP, folder, "src");
    const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((file) =>
      file.endsWith(".ts"),
    );

    // Assert
    expect(files.length).toBeGreaterThan(0);
    expect(
      files.filter((file) => readFileSync(join(src, file), "utf8").includes("notBuilt")),
    ).toStrictEqual([]);
  });
});
