import { type Identifier, type Node, type SourceFile, SyntaxKind, type Type } from "ts-morph";
import type { Named, NamedPlace, RenameAsked } from "./places.ts";

/** Where the new name means something else already (slice-064b, Design 3). TypeScript's rename doesn't look, and two of one name may still compile. */

/** Every place a word is written as a name, in the files that have it. */
const written = (files: readonly SourceFile[], name: RenameAsked["to"]): readonly Identifier[] =>
  files
    .filter((file) => file.getFullText().includes(name))
    .flatMap((file) => file.getDescendantsOfKind(SyntaxKind.Identifier))
    .filter((node) => node.getText() === name);

/** What gives a type or a class a member. */
const DECLARES: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.PropertySignature,
  SyntaxKind.MethodSignature,
  SyntaxKind.PropertyDeclaration,
  SyntaxKind.MethodDeclaration,
  SyntaxKind.GetAccessor,
  SyntaxKind.SetAccessor,
]);
/** And the rest of what a key is written first in. */
const KEYED: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  ...DECLARES,
  SyntaxKind.PropertyAssignment,
  SyntaxKind.EnumMember,
]);

type Piece = Pick<Node, "getParentOrThrow">;

/** What has two words, and the key first where it has both: `a as b`, and `{ a: b }` that's taken apart. */
const TWO_WORDS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.ImportSpecifier,
  SyntaxKind.ExportSpecifier,
  SyntaxKind.BindingElement,
]);
/** What reads a member: `a.b`, whose last word is the key. */
const READS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.PropertyAccessExpression,
  SyntaxKind.QualifiedName,
]);

/** Whether another name comes after this one: `a as b`, and `{ a: b }` or `{ a: { b } }` taken apart, but not `{ a = b }`. */
const isNamedTwice = (node: Pick<Identifier, "getNextSiblingIfKind">): boolean =>
  (node.getNextSiblingIfKind(SyntaxKind.AsKeyword) ??
    node.getNextSiblingIfKind(SyntaxKind.ColonToken)) !== undefined;

/** Whether it names a member, a key or what another file calls it, so nothing in this file is called that. */
const isKey = (node: Identifier): boolean => {
  const parent = node.getParentOrThrow();
  const kind = parent.getKind();
  const words = parent.getChildrenOfKind(SyntaxKind.Identifier);
  if (READS.has(kind)) return parent.getLastChild() === node;
  return words[0] === node && (KEYED.has(kind) || (TWO_WORDS.has(kind) && isNamedTwice(node)));
};

/** `export *` in a file that gives both names: one would hide the other, or neither be given. */
const givenBoth = (file: SourceFile, { name, to }: RenameAsked, from: ReadonlySet<SourceFile>) => {
  const stars = file
    .getExportDeclarations()
    .filter((each) => each.isNamespaceExport() && each.getNamespaceExport() === undefined);
  if (stars.length === 0) return [];
  const given = file.getExportSymbols();
  const ours = given.find((each) => each.getName() === name);
  const isOurs = (ours?.getAliasedSymbol() ?? ours)
    ?.getDeclarations()
    .some((each) => from.has(each.getSourceFile()));
  return isOurs === true && given.some((each) => each.getName() === to) ? stars : [];
};

/** What's in the way: where it is, and in which file. */
export type InTheWay = Pick<Node, "getSourceFile" | "getStartLineNumber">;

const filesOf = (declared: readonly Named[]): readonly SourceFile[] =>
  declared.slice(0, 1).flatMap((node) => node.getProject().getSourceFiles());

/** What a name at a file's top would run into, in any file that would have it. */
export const takenName = (
  declared: readonly Named[],
  places: ReadonlyMap<SourceFile, readonly NamedPlace[]>,
  asked: RenameAsked,
): readonly InTheWay[] => {
  const from = new Set(declared.map((node) => node.getSourceFile()));
  return [
    ...written([...places.keys()], asked.to).filter((node) => !isKey(node)),
    ...filesOf(declared).flatMap((file) => givenBoth(file, asked, from)),
  ];
};

/** What has the member that's written here. */
const holdersOf = (node: Piece): readonly Type[] => {
  const parent = node.getParentOrThrow();
  const read = parent.asKind(SyntaxKind.PropertyAccessExpression);
  if (read !== undefined) return [read.getExpression().getType()];
  const holder = parent.getParentOrThrow();
  const wanted = holder.asKind(SyntaxKind.ObjectLiteralExpression)?.getContextualType();
  return [holder.getType(), ...(wanted === undefined ? [] : [wanted])];
};

/** Where something that has the member gets one of the new name too, as an interface that extends it does; or where it's used, if what has both is only put together, as `K & { openedFor: … }` is. */
export const takenMember = (
  declared: readonly Named[],
  asked: RenameAsked,
): readonly InTheWay[] => {
  const parents = new Set<Node>(declared.map((node) => node.getParentOrThrow()));
  const isOurs = (type: Pick<Type, "getProperty">) =>
    type
      .getProperty(asked.name)
      ?.getDeclarations()
      .some((each) => parents.has(each)) === true;
  const found = written(filesOf(declared), asked.to).filter((node) =>
    holdersOf(node).some((type) => isOurs(type)),
  );
  const where = found.filter((node) => DECLARES.has(node.getParentOrThrow().getKind()));
  return where.length > 0 ? where : found;
};
