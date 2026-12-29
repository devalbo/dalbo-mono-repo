import type { Inferred } from "dalbo-brands";
import type { z } from "zod";
import { taggedInTypeScript } from "#src/tags/read/inTypeScript.ts";
import type { GherkinFeature, ParseGherkin } from "#src/tags/read/gherkin.contract.ts";
import {
  lineNumberSchema,
  TAG_GROUPS,
  type Tagged,
  type TaggedInFile,
  type TestFile,
  testFileSchema,
  type TestFileText,
  testTitleSchema,
  testFileTextSchema,
  writtenTagSchema,
} from "#src/tags/tags.contract.ts";

/** Test files as text, for the tags' own tests: none of it on disk. */

/** A path, a line of a file, a line's number and a tag, as a case writes each: read by its schema here. */
type Path = z.input<typeof testFileSchema>;
type Line = z.input<typeof testFileTextSchema>;
type LineAt = z.input<typeof lineNumberSchema>;
type Tag = z.input<typeof writtenTagSchema>;

export const fileAt = (path: Path): TestFile => testFileSchema.parse(path);
export const textOf = (...lines: readonly Line[]): TestFileText =>
  testFileTextSchema.parse(lines.join("\n"));

/** A thing that carries tags, all on its line, by what it's on. */
export const carrying = (
  on: Tagged["on"],
  line: LineAt,
  tags: readonly Tag[],
  under: readonly LineAt[] = [],
): Omit<Tagged, "file"> => ({
  line: lineNumberSchema.parse(line),
  on,
  title: null,
  tags: tags.map((tag) => ({
    tag: writtenTagSchema.parse(tag),
    line: lineNumberSchema.parse(line),
  })),
  under: under.map((one) => lineNumberSchema.parse(one)),
});

/** Files read, each by its path, with what's in it: TypeScript's text, or what a feature carries. */
export const filesOf = (
  files: Readonly<Record<Path, Line | readonly Omit<Tagged, "file">[]>>,
): ReadonlyMap<TestFile, TaggedInFile> =>
  new Map(
    Object.entries(files).map(([path, inside]): readonly [TestFile, TaggedInFile] => {
      const file = fileAt(path);
      return typeof inside === "string"
        ? [file, taggedInTypeScript(file, textOf(inside))]
        : [file, { is: "read", tagged: inside.map((one) => ({ file, ...one })), notRead: [] }];
    }),
  );

type Command = Inferred<typeof TAG_GROUPS.command>;
export const commandsOf = (
  ...names: readonly z.input<typeof TAG_GROUPS.command>[]
): ReadonlySet<Command> => new Set(names.map((name) => TAG_GROUPS.command.parse(name)));

/** The same, with a title. */
export const titled = (
  one: ReturnType<typeof carrying>,
  title: z.input<typeof testTitleSchema>,
): ReturnType<typeof carrying> => ({ ...one, title: testTitleSchema.parse(title) });

const at = (line: LineAt) => ({ location: { line } });
const tag = (name: Tag, line: LineAt) => ({ name, ...at(line) });
/**
 * What quickpickle's parser gives of a feature with a Rule, an Outline of two `Examples` and a background, since the
 * preset hasn't quickpickle: its own parser is run on real text in dalbo's integration tests (TAG-06).
 */
export const FEATURE: GherkinFeature = {
  ...at(2),
  name: "a",
  tags: [tag("@slice:012d", 1)],
  children: [
    {},
    { scenario: { ...at(7), name: "one", tags: [tag("@test-id:AB-01", 6)], examples: [] } },
    {
      rule: {
        ...at(12),
        name: "a rule",
        tags: [tag("@store-setup:none", 11)],
        children: [
          {},
          {
            scenario: {
              ...at(15),
              name: "two",
              tags: [tag("@command:label", 14)],
              examples: [
                { ...at(19), name: "", tags: [tag("@test-id:AB-02", 18)] },
                { ...at(24), name: "", tags: [] },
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
