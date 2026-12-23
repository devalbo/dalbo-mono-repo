import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { defaultBranded } from "dalbo-brands";
import { z } from "zod";
import { OWN_FOLDERS } from "../../../src/workspace/ownFolders.ts";

/** dalbo's own folders are its package's, and each workspace package its package.json names (slice-031b, case 11). */

const PACKAGES = join(import.meta.dirname, "..", "..", "..", "..");
const nameSchema = defaultBranded("WorkspacePackageName", z.string().min(1)).schema();
const rangeSchema = defaultBranded("DependencyRange", z.string().min(1)).schema();
const manifestSchema = z.looseObject({
  name: nameSchema,
  dependencies: z.record(nameSchema, rangeSchema).default({}),
});
const FOLDERS = new Map(
  readdirSync(PACKAGES).map((folder) => {
    const text = readFileSync(join(PACKAGES, folder, "package.json"), "utf8");
    return [manifestSchema.parse(JSON.parse(text)), `packages/${folder}`] as const;
  }),
);

describe("dalbo's own folders", () => {
  it("are its own and those its package.json depends on in the workspace, by name", () => {
    const dalbo = [...FOLDERS.keys()].find(({ name }) => name === "dalbo");
    const used = Object.entries(dalbo?.dependencies ?? {})
      .filter(([, range]) => range.startsWith("workspace:"))
      .map(([name]) => name);
    const expected = [...FOLDERS]
      .filter(([{ name }]) => name === "dalbo" || used.includes(name))
      .map(([, folder]) => folder);
    expect(OWN_FOLDERS).toEqual(expected.toSorted());
  });
});
