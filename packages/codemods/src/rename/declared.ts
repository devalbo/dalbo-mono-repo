import {
  type Identifier,
  type Node,
  type SourceFile,
  SymbolFlags,
  SyntaxKind,
  ts,
  type VariableDeclaration,
} from "ts-morph";
import type { CodeName } from "#src/codemod.contract.ts";
import { edited } from "#src/sweeps/edits.ts";
import { isTakenShort, type RenameAsked } from "./places.ts";

/** What a rename starts from: where the name is declared (slice-064b, Design 1). */

/** Where a name is declared, all of them: a value and a type of one name are one. */
export interface Declared {
  readonly nodes: readonly Identifier[];
  /** A member that may be left out. */
  readonly optional: boolean;
}

/** What a variable's called, or each name it's taken apart into: `const { a, b: [c] } = …` has `a` and `c`. */
const namesOf = (declared: Pick<VariableDeclaration, "getNameNode">): readonly Identifier[] => {
  const name = declared.getNameNode();
  const one = name.asKind(SyntaxKind.Identifier);
  if (one !== undefined) return [one];
  const patterns = [
    name.asKind(SyntaxKind.ObjectBindingPattern),
    name.asKind(SyntaxKind.ArrayBindingPattern),
  ];
  const elements = patterns.flatMap((pattern) => pattern?.getElements() ?? []);
  return elements.flatMap((each) => {
    const element = each.asKind(SyntaxKind.BindingElement);
    return element === undefined ? [] : namesOf(element);
  });
};

const atTop = (file: SourceFile, name: CodeName): readonly Identifier[] => {
  const named = [
    file.getFunction(name),
    file.getClass(name),
    file.getInterface(name),
    file.getTypeAlias(name),
    file.getEnum(name),
  ];
  return [
    ...file.getVariableDeclarations().flatMap((each) => namesOf(each)),
    ...named.flatMap((each) => each?.getNameNode() ?? []),
  ].filter((node) => node.getText() === name);
};

/** The name in what declares a member, a key of an object too: the first word in it that's this one. */
const nameAt = (
  declared: Pick<Node, "forEachChildAsArray">,
  name: CodeName,
): readonly Identifier[] => {
  const names = declared
    .forEachChildAsArray()
    .flatMap((each) => each.asKind(SyntaxKind.Identifier) ?? []);
  return names.filter((each) => each.getText() === name).slice(0, 1);
};

/** What an interface's or a type's member is declared by, which may be in another file: a type worked out from a schema has its keys. */
const ofMember = (file: SourceFile, of: CodeName, name: CodeName): Declared => {
  const members = [file.getInterface(of), file.getTypeAlias(of)].flatMap(
    (holder) => holder?.getType().getApparentProperty(name) ?? [],
  );
  return {
    nodes: members
      .flatMap((member) => member.getDeclarations())
      .flatMap((each) => nameAt(each, name)),
    optional: members.some((member) => member.hasFlags(SymbolFlags.Optional)),
  };
};

/** `const { opened } = …` as `const { opened: opened } = …`: renamed by itself, the object's own key would go with it. */
const keyWritten = (file: SourceFile, name: CodeName): void => {
  const short = atTop(file, name).filter((node) => isTakenShort(node));
  edited(
    file,
    short.map((node) => ({ from: node.getStart(), to: node.getStart(), text: `${name}: ` })),
  );
};

/** None where there's no such name. */
export const declaredBy = (
  file: SourceFile,
  { of, name }: Pick<RenameAsked, "of" | "name">,
): Declared => {
  if (of !== null) return ofMember(file, of, name);
  keyWritten(file, name);
  return { nodes: atTop(file, name), optional: false };
};

const isReserved = (kind: ts.SyntaxKind) =>
  (kind >= ts.SyntaxKind.FirstReservedWord && kind <= ts.SyntaxKind.LastFutureReservedWord) ||
  kind === ts.SyntaxKind.AwaitKeyword;

/** Whether it's a word of the language's own, as `class`, which nothing at a file's top can be called. */
export const isLanguages = (name: CodeName): boolean =>
  isReserved(ts.createScanner(ts.ScriptTarget.ESNext, true, undefined, name).scan());
