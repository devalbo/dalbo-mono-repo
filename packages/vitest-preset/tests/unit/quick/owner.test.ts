import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { noTestKnown, ownerIn, quickInputsSchema } from "../../../src/quick/owner.ts";
import {
  changedPathSchema,
  fileTextSchema,
  folderSchema,
} from "../../../src/quick/quick.contract.ts";

/** Which package's unit tests a changed file is for, and code no test is known for (slice-031g). */

const { tasks } = quickInputsSchema.parse({
  tasks: {
    brands: { "quick-unit": { inputGlobs: { "packages/*/src/**/*": {}, "pnpm-*": {} } } },
    dalbo: {
      "quick-unit": {
        inputFiles: { "docs/dalbo/plans/TEMPLATE.md": {}, "package.json": {} },
        inputGlobs: {
          "packages/*/src/**/*": {},
          "packages/dalbo/**/*": {},
          "!packages/dalbo/tests/property/**/*": {},
        },
      },
    },
  },
});

describe("a changed file's package", () => {
  it.each([
    ["its own, though another reads it first", "packages/dalbo/src/a.ts", "dalbo"],
    ["the one that names it", "docs/dalbo/plans/TEMPLATE.md", "dalbo"],
    ["the first that reads it", "packages/facts/src/a.ts", "brands"],
    ["none, left out of its inputs", "packages/dalbo/tests/property/a.test.ts", undefined],
    ["none, read by nobody", "docs/requirements.md", undefined],
    ["none, a file at the root", "package.json", undefined],
    ["none, a package's settings", "packages/dalbo/moon.yml", undefined],
  ])("is %s: %s", (_which, path, folder) => {
    // Act, Assert
    expect(ownerIn(tasks)(changedPathSchema.parse(path))).toBe(folder);
  });
});

const known = (path: z.input<typeof changedPathSchema>) =>
  noTestKnown(changedPathSchema.parse(path), new Set([folderSchema.parse("dalbo")]), [
    fileTextSchema.parse('run("bin/dalbo.ts")'),
  ]);

describe("code with no test known", () => {
  it("is a bin that no test names, or any in a package with no unit tests", () => {
    // Act, Assert
    expect(known("packages/dalbo/bin/other.ts")).toBe(true);
    expect(known("packages/store-tests/src/a.ts")).toBe(true);
  });

  it("isn't src, a bin that's named, or what isn't code", () => {
    // Act, Assert
    expect(known("packages/dalbo/src/a.ts")).toBe(false);
    expect(known("packages/dalbo/bin/dalbo.ts")).toBe(false);
    expect(known("packages/store-tests/tests/integration/a.test.ts")).toBe(false);
  });
});
