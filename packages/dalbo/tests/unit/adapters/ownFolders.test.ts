import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { defaultBranded } from "dalbo-brands";
import { workspacePackageNameSchema } from "dalbo-vitest-preset";
import { z } from "zod";
import { OWN_FOLDERS } from "#src/workspace/shipped/ownFolders.ts";

/** dalbo's own folders are its package's, and each workspace package its package.json names (slice-031b, case 11). */

const PACKAGES = join(import.meta.dirname, "..", "..", "..", "..", "..", "packages");
const rangeSchema = defaultBranded("OwnRange", z.string().min(1)).schema();
const manifestSchema = z.looseObject({
  name: workspacePackageNameSchema,
  dependencies: z.record(workspacePackageNameSchema, rangeSchema).default({}),
});
/** Each folder with a package.json: one left with none, its branch switched away from, is no package. */
const FOLDERS = globSync("*/package.json", { cwd: PACKAGES }).map((file) => {
  const text = readFileSync(join(PACKAGES, file), "utf8");
  return { ...manifestSchema.parse(JSON.parse(text)), folder: `packages/${dirname(file)}` };
});

/** The packages of the workspace that dalbo's package.json depends on, by name. */
const USED = FOLDERS.filter(({ name }) => name === "dalbo")
  .flatMap(({ dependencies }) => Object.entries(dependencies))
  .filter(([, range]) => range.startsWith("workspace:"))
  .map(([name]) => name);

describe("dalbo's own folders", () => {
  it("are its own and those its package.json depends on in the workspace, by name", () => {
    // Arrange
    const own = new Set(["dalbo", ...USED]);
    const expected = FOLDERS.filter(({ name }) => own.has(name)).map(({ folder }) => folder);

    // Assert
    expect(OWN_FOLDERS).toStrictEqual(expected.toSorted());
  });
});
