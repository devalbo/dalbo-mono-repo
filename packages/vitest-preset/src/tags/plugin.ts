import { createHash } from "node:crypto";
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { CacheKeyIdGenerator } from "vitest/node";
import { type DeclaringCall, declaringCalls } from "./calls.ts";
import { taggedInFeature } from "./inFeature.ts";
import { linesOf } from "./inTypeScript.ts";
import {
  type ParseGherkin,
  type Tagged,
  type TaggedInFile,
  testFileSchema,
  type TestFileText,
  testFileTextSchema,
} from "./tags.contract.ts";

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
const expectedFrom = (tagged: readonly Tagged[]): readonly Expected[] =>
  tagged
    .filter(({ on }) => on === "scenario")
    .flatMap((scenario) => {
      const above = tagged.filter(
        ({ on, line }) => (on === "feature" || on === "rule") && scenario.under.includes(line),
      );
      const examples = tagged.filter(
        ({ on, under }) => on === "examples" && under.includes(scenario.line),
      );
      return (examples.length === 0 ? [undefined] : examples).map((one) => ({
        line: scenario.line,
        tags: [...above, scenario, ...(one === undefined ? [] : [one])].flatMap(({ tags }) =>
          tags.map(({ tag }) => tag),
        ),
      }));
    });

const DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
/**
 * How many lines on, as a source map writes a number: five bits a digit, the lowest its sign, which is never less than
 * none here, since quickpickle writes the tests in the feature's order.
 */
const inMap = (linesOn: number): string => {
  const digits = (left: number): string =>
    left < 32
      ? DIGITS.charAt(left)
      : DIGITS.charAt((left % 32) + 32) + digits(Math.floor(left / 32));
  return digits(linesOn * 2);
};

/** Each line of `code` mapped to the feature's line its test or describe is of, or to none. */
const mappingsOf = (lines: readonly (number | null)[]): string => {
  let last = 1;
  return lines
    .map((line) => {
      if (line === null) return "";
      const segment = `AA${inMap(line - last)}A`;
      last = line;
      return segment;
    })
    .join(";");
};

/**
 * The lines of the code written, the feature and each Rule at their own, a describe each: left at the line it has in
 * that code, one would be run for a scenario whose line in the feature is the same.
 */
const groupLines = (
  written: TestFileText,
  calls: readonly DeclaringCall[],
  tagged: readonly Tagged[],
): (number | null)[] => {
  const lineOf = linesOf(written);
  const lines: (number | null)[] = written.split("\n").map(() => null);
  const groups = tagged.filter(({ on }) => on === "feature" || on === "rule");
  const describes = calls.filter(({ on }) => on === "describe").map(({ start }) => lineOf(start));
  for (const [index, { line }] of groups.entries()) {
    for (const at of describes.slice(index, index + 1)) lines.fill(line, at - 1, at);
  }
  return lines;
};

/** What quickpickle wrote of a feature, each test with its tags, and the map to the feature. */
export const withTags = (
  written: TestFileText,
  feature: { readonly id: string; readonly text: TestFileText },
  read: TaggedInFile,
) => {
  if (read.is === "does-not-parse") throw new Error(`${feature.id} doesn't parse as a feature`);
  const found = declaringCalls(written);
  if ("stoppedAt" in found) {
    throw new Error(`${feature.id}: what quickpickle wrote of it doesn't parse`);
  }
  const { calls } = found;
  // One that has a title alone is quickpickle's own, for a feature with nothing in it.
  const tests = calls.filter(({ on, args }) => on === "test" && args.length > 1);
  const expected = expectedFrom(read.tagged);
  if (tests.length !== expected.length) {
    throw new Error(
      `${feature.id}: quickpickle wrote ${tests.length} tests of ${expected.length} scenarios, so their tags can't be told apart`,
    );
  }
  const lineOf = linesOf(written);
  const lines = groupLines(written, calls, read.tagged);
  let code = "";
  let upTo = 0;
  const paired = tests.flatMap(({ start, end, args }, index) =>
    expected
      .slice(index, index + 1)
      .flatMap((one) =>
        args.slice(0, 1).map((title) => ({ ...one, start, end, titled: title.end })),
      ),
  );
  for (const { line, tags, start, end, titled } of paired) {
    lines.fill(line, lineOf(start) - 1, lineOf(end));
    code += `${written.slice(upTo, titled)}, { tags: ${JSON.stringify(tags)} }`;
    upTo = titled;
  }
  return {
    code: code + written.slice(upTo),
    map: {
      version: 3 as const,
      sources: [feature.id],
      sourcesContent: [feature.text],
      names: [],
      mappings: mappingsOf(lines),
    },
  };
};

/** This folder's code, as one word: what a feature is made into depends on it. */
const ownCode = (): string => {
  const hash = createHash("sha256");
  for (const file of globSync("*.ts", { cwd: import.meta.dirname }).toSorted()) {
    hash.update(readFileSync(join(import.meta.dirname, file)));
  }
  return hash.digest("hex");
};

/** The plugin, put after quickpickle's, whose `parseGherkin` it's given. */
export const featureTags = (parse: ParseGherkin) => ({
  name: "dalbo-feature-tags",
  // Vitest keeps what a file is made into on disk from run to run, by the file, the config and what that imports by its
  // path, which a package isn't: without this, a change here would go on giving the features made before it.
  configureVitest: (vitest: {
    readonly defineCacheKeyGenerator: (generator: CacheKeyIdGenerator) => void;
  }) => {
    const code = ownCode();
    vitest.defineCacheKeyGenerator(({ id }) => (id.endsWith(".feature") ? code : undefined));
  },
  transform: (written: string, id: string) => {
    if (!id.endsWith(".feature")) return null;
    const text = testFileTextSchema.parse(readFileSync(id, "utf8"));
    const read = taggedInFeature(testFileSchema.parse(id), text, parse);
    return withTags(testFileTextSchema.parse(written), { id, text }, read);
  },
});
