import { repoPathSchema } from "dalbo-limits";
import { Project } from "ts-morph";
import { describe, expect, it } from "vitest";
import { codeNameSchema } from "#src/codemod.contract.ts";
import type { Sources } from "#src/move/among.ts";
import { type Given, linesFor } from "#src/move/packages/gives.ts";
import { moduleNameSchema, packagesAt } from "#src/move/packages/packageAt.ts";
import type { Source } from "#tests/helpers/onFiles.ts";
import { madeRepo } from "#tests/unit/helpers/repo.ts";

/** The line an entry is given for a file: a type is never what makes the file load (slice-064b, Design 5; cl-rv1/1151). */

const WAS = repoPathSchema.parse("packages/a/src/made.ts");
const FILE = repoPathSchema.parse("packages/one/src/made.ts");
const ENTRY = {
  name: moduleNameSchema.parse("."),
  file: repoPathSchema.parse("packages/one/src/index.ts"),
};

/** The names given of a file with a value, `one`, and two types, `One` and `Two`. */
const linesOf = (names: readonly Source[]): ReturnType<typeof linesFor> => {
  const project = new Project({ useInMemoryFileSystem: true });
  const made =
    "export const one = 1;\nexport interface One { readonly n: 1 }\nexport type Two = 2;\n";
  const sources: Sources = new Map([[WAS, project.createSourceFile("made.ts", made)]]);
  const given = packagesAt(madeRepo([], []).root).flatMap((by) =>
    names.map((name): Given => ({
      by,
      entry: ENTRY,
      name: codeNameSchema.parse(name),
      file: FILE,
      was: WAS,
      usedBy: "code",
    })),
  );
  return linesFor(given, sources);
};

describe("what an entry is given of one file", () => {
  it.each<{ readonly names: readonly Source[]; readonly line: Source }>([
    { names: ["One", "Two"], line: 'export type { One, Two } from "./made.ts";\n' },
    { names: ["One", "one"], line: 'export { type One, one } from "./made.ts";\n' },
    { names: ["one"], line: 'export { one } from "./made.ts";\n' },
  ])("is $line", ({ names, line }) => {
    // Act
    const lines = linesOf(names);

    // Assert
    expect(lines).toStrictEqual([line]);
  });
});
