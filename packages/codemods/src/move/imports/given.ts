import { type SourceFile, type StringLiteral, SyntaxKind } from "ts-morph";
import type { RepoPath } from "dalbo-limits";
import { type CodeName, codeLineSchema, codeNameSchema } from "#src/codemod.contract.ts";
import type { MovingRefused, MovingReport } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";
import { type Piece, pieceOf } from "#src/sweeps/edits.ts";

/** Each import there is, and what it takes: names, which an entry can give, or something it can't (slice-064b, Design 7). */

export type Why = Extract<
  MovingRefused,
  { readonly refused: "cant-be-given" }
>["places"][number]["why"];

export type Taken =
  | { readonly is: "names"; readonly names: readonly CodeName[] }
  | { readonly is: "not-names"; readonly why: Why };

/** One import: where it is now, the words it has, and what it takes. */
export interface Import {
  readonly file: RepoPath;
  readonly line: MovingReport["mentions"][number]["line"];
  /** Its words with their quotes: what's written over. */
  readonly piece: Piece;
  readonly words: Text;
  readonly taken: Taken;
}

const notNames = (why: Why): Taken => ({ is: "not-names", why });

const namesOf = (given: readonly Text[]): Taken => {
  const names = given.map((name) => codeNameSchema.parse(name));
  return given.includes("default") ? notNames("by-default") : { is: "names", names };
};

/** What the import whose words these are takes. An `import()`, of a type's too, takes the file whole. */
const takenBy = (words: Pick<StringLiteral, "getParentIfKind">): Taken => {
  const imported = words.getParentIfKind(SyntaxKind.ImportDeclaration);
  if (imported !== undefined) {
    if (imported.getImportClause() === undefined) return notNames("for-its-effect");
    if (imported.getDefaultImport() !== undefined) return notNames("by-default");
    return imported.getNamespaceImport() === undefined
      ? namesOf(imported.getNamedImports().map((each) => each.getName()))
      : notNames("taken-whole");
  }
  const given = words.getParentIfKind(SyntaxKind.ExportDeclaration);
  return given?.hasNamedExports() === true
    ? namesOf(given.getNamedExports().map((each) => each.getName()))
    : notNames("taken-whole");
};

export const importsOf = (file: RepoPath, source: SourceFile): readonly Import[] =>
  source.getImportStringLiterals().map((words) => ({
    file,
    line: codeLineSchema.parse(words.getStartLineNumber()),
    piece: pieceOf(words),
    words: words.getLiteralText(),
    taken: takenBy(words),
  }));

const TYPES: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.InterfaceDeclaration,
  SyntaxKind.TypeAliasDeclaration,
]);

/** Whether what a file gives by this name is a type alone, so that an entry gives it as one. */
export const isType = (file: SourceFile, name: CodeName): boolean =>
  (file.getExportedDeclarations().get(name) ?? []).every((each) => TYPES.has(each.getKind()));
