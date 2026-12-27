import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tagsForVitest, testRunOf } from "./forVitest.ts";
import { taggedInFeature } from "./inFeature.ts";
import { taggedInTypeScript } from "./inTypeScript.ts";
import {
  type ParseGherkin,
  type TaggedInFile,
  type TestFile,
  testFileSchema,
  type TestFileText,
  testFileTextSchema,
} from "./tags.contract.ts";

/** A run's list of tags, from the files on disk: for a config, which Vitest loads before any test. */

const readIn = (
  folder: string,
  globs: readonly string[],
  read: (file: TestFile, text: TestFileText) => TaggedInFile,
): readonly TaggedInFile[] =>
  globSync(globs, { cwd: folder }).map((path) =>
    read(
      testFileSchema.parse(path),
      testFileTextSchema.parse(readFileSync(join(folder, path), "utf8")),
    ),
  );

/**
 * The tags of the package at `root`: its `tests/`, and every package's `shared-test/`, since a run has those by
 * importing them, and Vitest stops a file with a tag it wasn't told of.
 */
export const tagsOfPackage = (root: string) =>
  tagsForVitest(
    readIn(root, ["tests/**/*.ts", "../*/shared-test/**/*.ts"], taggedInTypeScript),
    testRunOf(),
  );

/** The tags of the features in `folder`; `parse` is quickpickle's. */
export const tagsOfFeatures = (folder: string, parse: ParseGherkin) =>
  tagsForVitest(
    readIn(folder, ["**/*.feature"], (file, text) => taggedInFeature(file, text, parse)),
    testRunOf(),
  );

/**
 * The tags of a package's own features, `tests/features/`, that its run hasn't already: for a run with both, since Vitest takes a
 * tag once (slice-023h).
 */
export const featureTagsBeside = (root: Parameters<typeof join>[0], parse: ParseGherkin) => {
  const had = new Set(tagsOfPackage(root).map(({ name }) => name));
  return tagsOfFeatures(join(root, "tests", "features"), parse).filter(
    ({ name }) => !had.has(name),
  );
};
