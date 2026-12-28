/** From bfg-mono-repo's tooling/scripts/src/lint/entries/typeNamesExported.ts at 7ce6e0de0. */
import { normalize } from "node:path";
import { parseSync } from "oxc-parser";
import type { Node, Program } from "oxc-parser";
import type { Name } from "#src/plugins/syntax.ts";
import type { Path, Walk } from "./sourceFiles.ts";

/**
 * The names a TypeScript file exports as types alone (a finding of bfg's, 2026-11-15): a type alias, an interface, or a
 * name exported with `type`, followed through re-exports. An `export type * from` exports only these of its module's
 * names for a value's use, so a test importing a value it doesn't carry isn't told to import it through the entry.
 */

/** Where a re-export is from: its `from`'s string. */
export type ModuleSource = Extract<Node, { readonly type: "ExportAllDeclaration" }>["source"];

/**
 * What the walk reads of namesExported.ts, passed in so the two keep no cycle: every name a file
 * exports, types and values, and the file a re-export's source names beside another.
 */
export interface Resolve {
  readonly all: (file: Path) => Iterable<Name>;
  readonly target: (file: Path, source: ModuleSource) => Path | undefined;
}

/** Where a walk is: what it reads by, and the files it's in the middle of, so a cycle ends. */
interface At {
  readonly walk: Walk;
  readonly resolve: Resolve;
  readonly visiting: ReadonlySet<Path>;
}

/** A specifier's name: an identifier, or a string, `export { "a-b" as c }`. */
type SpecifierName = Extract<Node, { readonly type: "ExportSpecifier" }>["local"];

const nameOf = (node: SpecifierName): Name => (node.type === "Identifier" ? node.name : node.value);

/** The name a declaration gives a type: a type alias's or an interface's; none for another. */
const typeDeclared = (declaration: Node | null): readonly Name[] =>
  declaration !== null &&
  (declaration.type === "TSTypeAliasDeclaration" || declaration.type === "TSInterfaceDeclaration")
    ? [declaration.id.name]
    : [];

/** The names a file declares as types at its top level, exported or not. */
const declaredTypes = (program: Program): ReadonlySet<Name> =>
  new Set(
    program.body.flatMap((statement) =>
      typeDeclared(statement.type === "ExportNamedDeclaration" ? statement.declaration : statement),
    ),
  );

/** What a statement's names are typed by: its own `type`, its file's types, or its source's. */
interface TypedBy {
  readonly file: Path;
  readonly local: ReadonlySet<Name>;
  readonly source: (source: ModuleSource) => ReadonlySet<Name>;
}

/** The type names one `export { … }` statement exports. */
const typeSpecifiers = (
  statement: Extract<Node, { readonly type: "ExportNamedDeclaration" }>,
  typed: TypedBy,
): readonly Name[] => {
  const types = statement.source === null ? typed.local : typed.source(statement.source);
  return statement.specifiers.flatMap((specifier) => {
    const isType =
      statement.exportKind === "type" ||
      specifier.exportKind === "type" ||
      types.has(nameOf(specifier.local));
    return isType ? [nameOf(specifier.exported)] : [];
  });
};

/** The type names one statement of a file exports. */
const typeNamesOf = (statement: Node, typed: TypedBy, at: At): readonly Name[] => {
  if (statement.type === "ExportNamedDeclaration") {
    return [...typeDeclared(statement.declaration), ...typeSpecifiers(statement, typed)];
  }
  if (statement.type !== "ExportAllDeclaration" || statement.exported !== null) {
    return [];
  }
  const target = at.resolve.target(typed.file, statement.source);
  if (target === undefined) {
    return [];
  }
  return statement.exportKind === "type"
    ? [...at.resolve.all(target)]
    : [...typeNamesIn(target, { ...at, visiting: new Set() })];
};

/** The type names `file` exports, read from its source. */
const parsedTypeNames = (file: Path, at: At): ReadonlySet<Name> => {
  const within: At = { ...at, visiting: new Set([...at.visiting, file]) };
  const { program } = parseSync(file, at.walk.files.read(file));
  const typed: TypedBy = {
    file,
    local: declaredTypes(program),
    source: (source) => {
      const target = at.resolve.target(file, source);
      return target === undefined ? new Set() : typeNamesIn(target, within);
    },
  };
  return new Set(program.body.flatMap((statement) => typeNamesOf(statement, typed, within)));
};

const typeNamesIn = (file: Path, at: At): ReadonlySet<Name> => {
  const path = normalize(file);
  if (!at.walk.files.has(path) || at.visiting.has(path)) {
    return new Set();
  }
  return at.walk.types.at(path, () => parsedTypeNames(path, at));
};

/** The names `file` exports as types alone, each `export type *` counting every name of its module. */
export const typeNamesExportedFrom = (
  file: Path,
  walk: Walk,
  resolve: Resolve,
): ReadonlySet<Name> => typeNamesIn(file, { walk, resolve, visiting: new Set() });
