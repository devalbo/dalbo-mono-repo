import { createHash } from "node:crypto";
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { CacheKeyIdGenerator } from "vitest/node";
import type { z } from "zod";
import { type DeclaringCall, declaringCalls, type Span } from "#src/tags/read/calls.ts";
import { type Feature, type Transformed, transformed } from "./featureMap.ts";
import { taggedInFeature } from "#src/tags/read/inFeature.ts";
import { linesOf } from "#src/tags/read/inTypeScript.ts";
import {
  type Tagged,
  type TaggedInFile,
  testFileSchema,
  type TestFileText,
  testFileTextSchema,
} from "./tags.contract.ts";

/** What reads a feature's text: quickpickle's. */
type ParseGherkin = Parameters<typeof taggedInFeature>[2];

/**
 * A feature's tests given to Vitest with their tags, and at their scenarios' own lines (slice-031f, TAG-06). quickpickle
 * writes a feature as code with the tags in each title alone, and no map back to the feature, so Vitest can neither
 * filter by a tag nor find `a.feature:34`. This goes over what it wrote.
 */

/** A test quickpickle writes: a scenario's, or one for each of its `Examples` where it has several. */
interface Expected {
  readonly line: Tagged["line"];
  readonly tags: readonly Tagged["tags"][number]["tag"][];
}
const expectedOf = (scenario: Tagged, tagged: readonly Tagged[]): readonly Expected[] => {
  const above = tagged.filter(
    ({ on, line }) => (on === "feature" || on === "rule") && scenario.under.includes(line),
  );
  const examples = tagged.filter(
    ({ on, under }) => on === "examples" && under.includes(scenario.line),
  );
  return (examples.length === 0 ? [[]] : examples.map((one) => [one])).map((own) => ({
    line: scenario.line,
    tags: [...above, scenario, ...own].flatMap(({ tags }) => tags.map(({ tag }) => tag)),
  }));
};

/** Lines of the code written, and the feature's line they're of. */
interface Placed {
  readonly line: Tagged["line"];
  readonly from: Tagged["line"];
  readonly to: Tagged["line"];
}
/**
 * The feature and each Rule at their own lines, a describe each: left at the line it has in that code, one would be run
 * for a scenario whose line in the feature is the same.
 */
const groupsPlaced = (
  written: TestFileText,
  calls: readonly DeclaringCall[],
  tagged: readonly Tagged[],
): readonly Placed[] => {
  const lineOf = linesOf(written);
  const groups = tagged.filter(({ on }) => on === "feature" || on === "rule");
  return calls
    .filter(({ on }) => on === "describe")
    .flatMap(({ start }, index) =>
      groups
        .slice(index, index + 1)
        .map(({ line }) => ({ line, from: lineOf(start), to: lineOf(start) })),
    );
};
const linesPlaced = (
  written: TestFileText,
  placed: readonly Placed[],
): readonly (Tagged["line"] | null)[] => {
  const lines: (Tagged["line"] | null)[] = written.split("\n").map(() => null);
  for (const { line, from, to } of placed) lines.fill(line, from - 1, to);
  return lines;
};

type Offset = DeclaringCall["end"];
/** A test written, with what its scenario is tagged and where its title ends. */
type Paired = Expected & Span & { readonly titled: Offset };
const pairedOf = (
  tests: readonly DeclaringCall[],
  expected: readonly Expected[],
): readonly Paired[] =>
  tests.flatMap(({ start, end, args }, index) => {
    const titles = args.slice(0, 1);
    return expected
      .slice(index, index + 1)
      .flatMap((one) => titles.map((title) => ({ ...one, start, end, titled: title.end })));
  });
/** The code, each test's tags put in after its title. */
const codeTagged = (written: TestFileText, paired: readonly Paired[]): TestFileText => {
  const upTo = paired.map(({ titled, tags }, index) => {
    const from = paired[index - 1]?.titled ?? 0;
    return `${written.slice(from, titled)}, { tags: ${JSON.stringify(tags)} }`;
  });
  return testFileTextSchema.parse(upTo.join("") + written.slice(paired.at(-1)?.titled ?? 0));
};

/** What quickpickle wrote of a feature, each test with its tags, and the map to the feature. */
export const withTags = (
  written: TestFileText,
  feature: Feature,
  read: TaggedInFile,
): Transformed => {
  const { id } = feature;
  // Thrown, here and below: it's how a plugin tells Vite that a file can't be made, and that file alone fails.
  if (read.is === "does-not-parse") throw new Error(`${id} doesn't parse as a feature`);
  const found = declaringCalls(written);
  if (found.is === "stopped") {
    throw new Error(`${id}: what quickpickle wrote of it doesn't parse`);
  }
  // One that has a title alone is quickpickle's own, for a feature with nothing in it.
  const tests = found.calls.filter(({ on, args }) => on === "test" && args.length > 1);
  const expected = read.tagged
    .filter(({ on }) => on === "scenario")
    .flatMap((scenario) => expectedOf(scenario, read.tagged));
  if (tests.length !== expected.length) {
    throw new Error(
      `${id}: quickpickle wrote ${tests.length} tests of ${expected.length} scenarios, so their tags can't be told apart`,
    );
  }
  const lineOf = linesOf(written);
  const paired = pairedOf(tests, expected);
  const lines = linesPlaced(written, [
    ...groupsPlaced(written, found.calls, read.tagged),
    ...paired.map(({ line, start, end }) => ({ line, from: lineOf(start), to: lineOf(end) })),
  ]);
  return transformed(feature, codeTagged(written, paired), lines);
};

/** This folder's code, as one word: what a feature is made into depends on it. */
const ownCode = (): ReturnType<CacheKeyIdGenerator> => {
  const hash = createHash("sha256");
  for (const file of globSync("*.ts", { cwd: import.meta.dirname }).toSorted()) {
    hash.update(readFileSync(join(import.meta.dirname, file)));
  }
  return hash.digest("hex");
};

/** A file's key by its name alone, which is all this looks at. */
type KeyOf = (
  file: Pick<Parameters<CacheKeyIdGenerator>[0], "id">,
) => ReturnType<CacheKeyIdGenerator>;
/** What this needs of what Vitest gives a plugin. */
interface KeysKept {
  readonly defineCacheKeyGenerator: (generator: KeyOf) => void;
}
interface FeatureTags {
  readonly name: "dalbo-feature-tags";
  readonly configureVitest: (keys: KeysKept) => void;
  readonly transform: (
    written: z.input<typeof testFileTextSchema>,
    id: z.input<typeof testFileSchema>,
  ) => Transformed | null;
}
/** The plugin, put after quickpickle's, whose `parseGherkin` it's given. */
export const featureTags = (parse: ParseGherkin): FeatureTags => ({
  name: "dalbo-feature-tags",
  // Vitest keeps what a file is made into on disk from run to run, by the file, the config and what that imports by its
  // path, which a package isn't: without this, a change here would go on giving the features made before it.
  configureVitest: (keys) => {
    const code = ownCode();
    keys.defineCacheKeyGenerator(({ id }) => (id.endsWith(".feature") ? code : undefined));
  },
  transform: (written, id) => {
    if (!id.endsWith(".feature")) return null;
    const file = testFileSchema.parse(id);
    const text = testFileTextSchema.parse(readFileSync(file, "utf8"));
    const read = taggedInFeature(file, text, parse);
    return withTags(testFileTextSchema.parse(written), { id: file, text }, read);
  },
});
