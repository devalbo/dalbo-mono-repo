import { taggedInTypeScript } from "../../src/tags/inTypeScript.ts";
import {
  type GherkinFeature,
  lineNumberSchema,
  type ParseGherkin,
  TAG_GROUPS,
  type Tagged,
  type TaggedInFile,
  type TestFile,
  testFileSchema,
  testFileTextSchema,
  writtenTagSchema,
} from "../../src/tags/tags.contract.ts";

/** Test files as text, for the tags' own tests: none of it on disk. */

export const fileAt = (path: string) => testFileSchema.parse(path);
export const textOf = (...lines: readonly string[]) => testFileTextSchema.parse(lines.join("\n"));

/** A thing that carries tags, all on its line, by what it's on. */
export const carrying = (
  on: Tagged["on"],
  line: number,
  tags: readonly string[],
  under: readonly number[] = [],
): Omit<Tagged, "file"> => ({
  line: lineNumberSchema.parse(line),
  on,
  tags: tags.map((tag) => ({
    tag: writtenTagSchema.parse(tag),
    line: lineNumberSchema.parse(line),
  })),
  under: under.map((one) => lineNumberSchema.parse(one)),
});

/** Files read, each by its path, with what's in it: TypeScript's text, or what a feature carries. */
export const filesOf = (
  files: Readonly<Record<string, string | readonly Omit<Tagged, "file">[]>>,
): ReadonlyMap<TestFile, TaggedInFile> =>
  new Map(
    Object.entries(files).map(([path, inside]): readonly [TestFile, TaggedInFile] => {
      const file = fileAt(path);
      return typeof inside === "string"
        ? [file, taggedInTypeScript(file, textOf(inside))]
        : [file, { is: "read", tagged: inside.map((one) => ({ file, ...one })), notRead: [] }];
    }),
  );

export const commandsOf = (...names: readonly string[]) =>
  new Set(names.map((name) => TAG_GROUPS.command.parse(name)));

const at = (line: number) => ({ location: { line } });
const tag = (name: string, line: number) => ({ name, ...at(line) });
/**
 * What quickpickle's parser gives of a feature with a Rule, an Outline of two `Examples` and a background, since the
 * preset hasn't quickpickle: its own parser is run on real text in dalbo's integration tests (TAG-06).
 */
export const FEATURE: GherkinFeature = {
  ...at(2),
  tags: [tag("@slice:012d", 1)],
  children: [
    {},
    { scenario: { ...at(7), tags: [tag("@test-id:AB-01", 6)], examples: [] } },
    {
      rule: {
        ...at(12),
        tags: [tag("@store-setup:none", 11)],
        children: [
          {},
          {
            scenario: {
              ...at(15),
              tags: [tag("@command:label", 14)],
              examples: [
                { ...at(19), tags: [tag("@test-id:AB-02", 18)] },
                { ...at(24), tags: [] },
              ],
            },
          },
        ],
      },
    },
  ],
};
export const parseTo =
  (feature?: GherkinFeature): ParseGherkin =>
  () =>
    feature === undefined ? {} : { feature };
