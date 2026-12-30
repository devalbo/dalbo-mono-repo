import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { tagsForVitest, testRunOf } from "./forVitest.ts";
import { taggedInFeature } from "#src/tags/read/inFeature.ts";
import { taggedInTypeScript } from "#src/tags/read/inTypeScript.ts";
import type { ParseGherkin } from "#src/tags/read/gherkin.contract.ts";
import {
  type TaggedInFile,
  type TagsForVitest,
  type TestFile,
  testFileSchema,
  type TestFileText,
  testFileTextSchema,
} from "./tags.contract.ts";

/** A run's list of tags, from the files on disk: for a config, which Vitest loads before any test. */

/** A folder tags are read in, as a config gives it: its own `import.meta.dirname`, or one under that. */
const tagsFolderSchema = defaultBranded("TagsFolder", z.string().min(1)).schema();
type GivenFolder = z.input<typeof tagsFolderSchema>;
type VitestTags = ReturnType<TagsForVitest>;

const readIn = (
  folder: Inferred<typeof tagsFolderSchema>,
  globs: readonly ("tests/**/*.ts" | "../../packages/*/shared-test/**/*.ts" | "**/*.feature")[],
  read: (file: TestFile, text: TestFileText) => TaggedInFile,
): readonly TaggedInFile[] =>
  globSync(globs, { cwd: folder }).map((path) => {
    const text = readFileSync(join(folder, path), "utf8");
    return read(testFileSchema.parse(path), testFileTextSchema.parse(text));
  });

/**
 * The tags of the package at `root`: its `tests/`, and every package's `shared-test/`, since a run has those by
 * importing them, and Vitest stops a file with a tag it wasn't told of. By `packages/` and not by what's beside it, so
 * that a copy StrykerJS makes in `packages-planted/` has them too (slice-069a).
 */
export const tagsOfPackage = (root: GivenFolder): VitestTags =>
  tagsForVitest(
    readIn(
      tagsFolderSchema.parse(root),
      ["tests/**/*.ts", "../../packages/*/shared-test/**/*.ts"],
      taggedInTypeScript,
    ),
    testRunOf(),
  );

/** The tags of the features in `folder`; `parse` is quickpickle's. */
export const tagsOfFeatures = (folder: GivenFolder, parse: ParseGherkin): VitestTags =>
  tagsForVitest(
    readIn(tagsFolderSchema.parse(folder), ["**/*.feature"], (file, text) =>
      taggedInFeature(file, text, parse),
    ),
    testRunOf(),
  );

/**
 * The tags of a package's own features, `tests/features/`, that its run hasn't already: for a run with both, since Vitest takes a
 * tag once (slice-023h).
 */
export const featureTagsBeside = (root: GivenFolder, parse: ParseGherkin): VitestTags => {
  const had = new Set(tagsOfPackage(root).map(({ name }) => name));
  return tagsOfFeatures(join(root, "tests", "features"), parse).filter(
    ({ name }) => !had.has(name),
  );
};
