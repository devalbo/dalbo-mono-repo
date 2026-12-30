import { codeNameSchema } from "#src/codemod.contract.ts";
import { renamedIn } from "#src/rename/renaming.ts";
import type { Files, Source } from "#tests/helpers/onFiles.ts";
import { repoPathSchema } from "dalbo-limits";
import { Project } from "ts-morph";
import { describe, expect, it } from "vitest";

/** A member renamed where it's taken apart into a variable (slice-064b; cl-vk7/1016#1): the variable keeps its name, and so does each use of it. */

const KEPT = "export interface Kept { readonly author: 1 | 2 }\n";
const FIRST = "a.ts";

/** `Kept.author` renamed to `writtenBy` over these files, the first with `Kept` in it: how it ended, each file after, and what the types refuse. */
const renamedOver = (files: Files) => {
  const project = new Project({
    useInMemoryFileSystem: true,
    compilerOptions: { strict: true, allowImportingTsExtensions: true, noEmit: true },
  });
  const sources = Object.entries(files).map(([path, text]) =>
    project.createSourceFile(path, path === FIRST ? `${KEPT}${text}` : text),
  );
  const asked: Parameters<typeof renamedIn>[1] = {
    codemod: "rename",
    file: repoPathSchema.parse(FIRST),
    withSchemaKeys: false,
    of: codeNameSchema.parse("Kept"),
    name: codeNameSchema.parse("author"),
    to: codeNameSchema.parse("writtenBy"),
  };
  const { is } = renamedIn(project.getSourceFileOrThrow(FIRST), asked, (file) =>
    repoPathSchema.parse(file.getBaseName()),
  );
  return {
    is,
    after: sources.map((file) => file.getFullText().replace(/^export interface Kept .*\n/u, "")),
    refused: sources.flatMap((file) => file.getPreEmitDiagnostics()).length,
  };
};

const CASES: readonly (readonly [name: Source, before: Source, after: Source])[] = [
  [
    "a const",
    "export const f = (row: Kept) => { const { author } = row; return author; };",
    "export const f = (row: Kept) => { const { writtenBy: author } = row; return author; };",
  ],
  [
    "a parameter",
    "export const f = ({ author }: Kept) => [author, author];",
    "export const f = ({ writtenBy: author }: Kept) => [author, author];",
  ],
  [
    "one with a default",
    "export const f = ({ author = 2 }: Partial<Kept>) => author;",
    "export const f = ({ writtenBy: author = 2 }: Partial<Kept>) => author;",
  ],
  [
    "one inside another",
    "export const f = ({ of: { author } }: { readonly of: Kept }) => author;",
    "export const f = ({ of: { writtenBy: author } }: { readonly of: Kept }) => author;",
  ],
  [
    "a loop",
    "export const f = (all: Kept[]) => { for (const { author } of all) f([{ author }]); };",
    "export const f = (all: Kept[]) => { for (const { writtenBy: author } of all) f([{ writtenBy: author }]); };",
  ],
  [
    "one given a name of its own",
    "export const f = ({ author: who }: Kept) => who;",
    "export const f = ({ writtenBy: who }: Kept) => who;",
  ],
  [
    "one beside something that has the new name",
    "const writtenBy = 3; export const f = ({ author }: Kept) => [author, writtenBy];",
    "const writtenBy = 3; export const f = ({ writtenBy: author }: Kept) => [author, writtenBy];",
  ],
  [
    "one given on to what isn't of that type",
    "export const f = ({ author }: Kept) => ({ author });",
    "export const f = ({ writtenBy: author }: Kept) => ({ author });",
  ],
];

describe("a member that's taken apart, renamed", () => {
  it.each(CASES)("keeps the variable's name in %s", (_name, before, after) => {
    // Act, Assert
    expect(renamedOver({ [FIRST]: before })).toStrictEqual({
      is: "renamed",
      after: [after],
      refused: 0,
    });
  });

  it("keeps it in the files that import the variable, or give it on", () => {
    // Arrange
    const users =
      'import { author } from "./a.ts"; export { author } from "./a.ts"; export const g = author;';
    const its = "declare const row: Kept; export const { author } = row;";

    // Act, Assert
    expect(renamedOver({ [FIRST]: its, "b.ts": users })).toStrictEqual({
      is: "renamed",
      after: ["declare const row: Kept; export const { writtenBy: author } = row;", users],
      refused: 0,
    });
  });
});
