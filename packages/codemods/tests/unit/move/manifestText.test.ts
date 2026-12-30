import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { folderPathSchema, repoPathSchema } from "dalbo-limits";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { entryFor } from "#src/move/imports/entry.ts";
import { type Changes, manifestText } from "#src/move/packages/manifestText.ts";
import { type PackageAt, packagesAt } from "#src/move/packages/packageAt.ts";
import type { Source } from "#tests/helpers/onFiles.ts";

/** A `package.json` whose `exports` has a path for each condition keeps each, as it was written (slice-064b, Design 5; cl-vk7/1022). */

const TYPES = "./src/index.d.ts";
const MAIN = "./src/index.ts";
const CONDITIONS = { types: TYPES, default: MAIN };

/** The one package of a workspace, with `exports` as given. */
const having = (exports: Source): readonly PackageAt[] => {
  const root = folderPathSchema.parse(tempFolder("manifest-"));
  writeFileSync(join(root, "pnpm-workspace.yaml"), "packages:\n  - packages/*\n");
  mkdirSync(join(root, "packages/c"), { recursive: true });
  writeFileSync(join(root, "packages/c/package.json"), `{ "name": "c", "exports": ${exports} }\n`);
  return packagesAt(root);
};

const wholeSchema = z.looseObject({});
const NOTHING: Changes = { depends: [], entries: [], moved: new Map() };

/** Each package's text once `changes` are made, read again. */
const after = (exports: Source, changesFor: (by: PackageAt) => Changes) =>
  having(exports).map((by) => {
    const text = manifestText(by, changesFor(by)) ?? "null";
    return wholeSchema.parse(JSON.parse(text));
  });

/** An entry for what's in its `shared-test/`, which it hasn't. */
const oneMore = (by: PackageAt): Changes => {
  const { entry } = entryFor(by, repoPathSchema.parse("packages/c/shared-test/one.ts"));
  return { ...NOTHING, entries: entry === null ? [] : [entry] };
};

const SHARED = { "./shared-test": "./shared-test/index.ts" };

describe("exports, given an entry it hadn't", () => {
  it.each<{
    readonly title: Source;
    readonly had: Source;
    readonly main: typeof CONDITIONS | Source;
  }>([
    { title: "conditions", had: JSON.stringify({ ".": CONDITIONS }), main: CONDITIONS },
    { title: "conditions and no name", had: JSON.stringify(CONDITIONS), main: CONDITIONS },
    { title: "a path and no name", had: JSON.stringify(MAIN), main: MAIN },
  ])("keeps the main one's $title", ({ had, main }) => {
    // Act
    const now = after(had, oneMore);

    // Assert
    expect(now).toStrictEqual([{ name: "c", exports: { ".": main, ...SHARED } }]);
  });

  it("has that one alone, where it had none", () => {
    // Act
    const now = after("{}", oneMore);

    // Assert
    expect(now).toStrictEqual([{ name: "c", exports: SHARED }]);
  });
});

describe("exports, where a file it names for a condition moves", () => {
  it("has the new place, for that condition alone", () => {
    // Arrange
    const from = repoPathSchema.parse("packages/c/src/index.d.ts");
    const to = repoPathSchema.parse("packages/c/src/types/index.d.ts");

    // Act
    const now = after(JSON.stringify({ ".": CONDITIONS }), () => ({
      ...NOTHING,
      moved: new Map([[from, to]]),
    }));

    // Assert
    expect(now).toStrictEqual([
      { name: "c", exports: { ".": { types: "./src/types/index.d.ts", default: MAIN } } },
    ]);
  });
});
