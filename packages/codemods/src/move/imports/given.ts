import {
  type ExportDeclaration,
  type ExportedDeclarations,
  type ExportSpecifier,
  type ImportDeclaration,
  type ImportSpecifier,
  type SourceFile,
  type StringLiteral,
  SyntaxKind,
} from "ts-morph";
import type { RepoPath } from "dalbo-limits";
import { type CodeName, codeLineSchema, codeNameSchema } from "#src/codemod.contract.ts";
import type { MovingRefused, MovingReport } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";
import { type Edit, type Piece, pieceOf } from "#src/sweeps/edits.ts";

/** Each import there is, and what it takes: names, which an entry can give, or something it can't (slice-064b, Design 7). */

export type Why = Extract<
  MovingRefused,
  { readonly refused: "cant-be-given" }
>["places"][number]["why"];

/** A name, and how it's written there: `type A`, or `a as b`. */
interface NameTaken {
  readonly name: CodeName;
  readonly text: Text;
}

export type Taken =
  | {
      readonly is: "names";
      readonly names: readonly NameTaken[];
      readonly whole: Piece;
      /** What's before the names' `{`, and after the import's words. */
      readonly before: Text;
      readonly after: Text;
    }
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

type Whole = Pick<ImportDeclaration | ExportDeclaration, "getStart" | "getEnd" | "getText">;
type Words = Pick<StringLiteral, "getParentIfKind" | "getStart" | "getEnd">;
type Specifiers = readonly Pick<ImportSpecifier | ExportSpecifier, "getName" | "getFullText">[];

const namesOf = (given: Specifiers, whole: Whole, words: Words): Taken => {
  if (given.some((each) => each.getName() === "default")) return notNames("by-default");
  const text = whole.getText();
  return {
    is: "names",
    names: given.map((each) => ({
      name: codeNameSchema.parse(each.getName()),
      text: each.getFullText().trim(),
    })),
    whole: pieceOf(whole),
    before: text.slice(0, text.indexOf("{")),
    after: text.slice(words.getEnd() - whole.getStart()),
  };
};

/** What the import whose words these are takes. An `import()`, of a type's too, takes the file whole. */
const takenBy = (words: Words): Taken => {
  const imported = words.getParentIfKind(SyntaxKind.ImportDeclaration);
  if (imported !== undefined) {
    if (imported.getImportClause() === undefined) return notNames("for-its-effect");
    if (imported.getDefaultImport() !== undefined) return notNames("by-default");
    return imported.getNamespaceImport() === undefined
      ? namesOf(imported.getNamedImports(), imported, words)
      : notNames("taken-whole");
  }
  const given = words.getParentIfKind(SyntaxKind.ExportDeclaration);
  return given?.hasNamedExports() === true
    ? namesOf(given.getNamedExports(), given, words)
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

/** An import with other words; null where they're what it has. */
export const reworded = ({ piece, words: had }: Import, words: Text): Edit | null =>
  words === had ? null : { ...piece, text: JSON.stringify(words) };

const TYPES: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.InterfaceDeclaration,
  SyntaxKind.TypeAliasDeclaration,
]);

/** What a file gives by a name: nothing, for one that isn't among the sources, as an entry that's built. */
export const declaredIn = (
  file: SourceFile | undefined,
  name: CodeName,
): readonly ExportedDeclarations[] => file?.getExportedDeclarations().get(name) ?? [];

/** Whether what a file gives by this name is a type alone, so that an entry gives it as one. */
export const isType = (file: SourceFile, name: CodeName): boolean =>
  declaredIn(file, name).every((each) => TYPES.has(each.getKind()));
