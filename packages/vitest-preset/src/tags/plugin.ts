import { readFileSync } from "node:fs";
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

/** Each line of `code` mapped to the feature's line its test is of, or to none. */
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

/** What quickpickle wrote of a feature, each test with its tags, and the map to the feature. */
export const withTags = (
  written: TestFileText,
  feature: { readonly id: string; readonly text: TestFileText },
  read: TaggedInFile,
) => {
  if (read.is === "does-not-parse") throw new Error(`${feature.id} doesn't parse as a feature`);
  // One that has a title alone is quickpickle's own, for a feature with nothing in it.
  const tests: readonly DeclaringCall[] = declaringCalls(written).filter(
    ({ on, args }) => on === "test" && args.length > 1,
  );
  const expected = expectedFrom(read.tagged);
  if (tests.length !== expected.length) {
    throw new Error(
      `${feature.id}: quickpickle wrote ${tests.length} tests of ${expected.length} scenarios, so their tags can't be told apart`,
    );
  }
  const lineOf = linesOf(written);
  const lines: (number | null)[] = written.split("\n").map(() => null);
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

/** The plugin, put after quickpickle's, whose `parseGherkin` it's given. */
export const featureTags = (parse: ParseGherkin) => ({
  name: "dalbo-feature-tags",
  transform: (written: string, id: string) => {
    if (!id.endsWith(".feature")) return null;
    const text = testFileTextSchema.parse(readFileSync(id, "utf8"));
    const read = taggedInFeature(testFileSchema.parse(id), text, parse);
    return withTags(testFileTextSchema.parse(written), { id, text }, read);
  },
});
