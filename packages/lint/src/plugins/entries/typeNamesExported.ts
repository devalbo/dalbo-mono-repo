/** From bfg-mono-repo's tooling/scripts/src/lint/entries/typeNamesExported.ts at 7ce6e0de0. */
import { existsSync, readFileSync } from "node:fs";
import { normalize } from "node:path";
import { parseSync } from "oxc-parser";
import type { Node, Program } from "oxc-parser";

/**
 * The names a TypeScript file exports as types alone (roadmap slice-188; clanker-ee's finding,
 * 2026-11-15): a type alias, an interface, or a name exported with `type`, followed through
 * re-exports. An `export type * from` exports only these of its module's names for a value's use,
 * so a test importing a value it doesn't carry isn't told to import it through the entry.
 */

/**
 * What the walk reads of namesExported.ts, passed in so the two keep no cycle: every name a file
 * exports, types and values, and the file a re-export's source names beside another.
 */
type Resolve = {
  readonly all: (file: string) => Iterable<string>;
  readonly target: (abs: string, source: Node) => string | undefined;
};

const memo = new Map<string, ReadonlySet<string>>();

/** Clears the memo (tests). */
const clearTypeNamesCache = (): void => {
  memo.clear();
};

/** A specifier's name: an identifier, or a string, `export { "a-b" as c }`. */
type SpecifierName = Extract<Node, { readonly type: "ExportSpecifier" }>["local"];

const nameOf = (node: SpecifierName): string =>
  node.type === "Identifier" ? node.name : node.value;

/** The name a declaration gives a type: a type alias's or an interface's; none for another. */
const typeDeclared = (declaration: Node | null): readonly string[] =>
  declaration !== null &&
  (declaration.type === "TSTypeAliasDeclaration" || declaration.type === "TSInterfaceDeclaration")
    ? [declaration.id.name]
    : [];

/** The names a file declares as types at its top level, exported or not. */
const declaredTypes = (program: Program): ReadonlySet<string> =>
  new Set(
    program.body.flatMap((statement) =>
      typeDeclared(statement.type === "ExportNamedDeclaration" ? statement.declaration : statement),
    ),
  );

/** What a statement's names are typed by: its own `type`, its file's types, or its source's. */
type TypedBy = {
  readonly local: ReadonlySet<string>;
  readonly source: (source: Node) => ReadonlySet<string>;
};

/** The type names one `export { … }` statement exports. */
const typeSpecifiers = (
  statement: Extract<Node, { readonly type: "ExportNamedDeclaration" }>,
  typed: TypedBy,
): readonly string[] => {
  const types = statement.source === null ? typed.local : typed.source(statement.source);
  return statement.specifiers.flatMap((specifier) => {
    const isType =
      statement.exportKind === "type" ||
      specifier.exportKind === "type" ||
      types.has(nameOf(specifier.local));
    return isType ? [nameOf(specifier.exported)] : [];
  });
};

/** The type names one statement exports. */
const typeNamesOf = (
  statement: Node,
  typed: TypedBy,
  resolve: Resolve,
  abs: string,
): readonly string[] => {
  if (statement.type === "ExportNamedDeclaration") {
    return [...typeDeclared(statement.declaration), ...typeSpecifiers(statement, typed)];
  }
  if (statement.type !== "ExportAllDeclaration" || statement.exported !== null) {
    return [];
  }
  const target = resolve.target(abs, statement.source);
  if (target === undefined) {
    return [];
  }
  return statement.exportKind === "type"
    ? [...resolve.all(target)]
    : [...typeNamesExportedFrom(target, resolve, new Set<string>())];
};

/** The type names `abs` exports, read from its source, `abs` among `visiting` meanwhile. */
const parsedTypeNames = (
  abs: string,
  resolve: Resolve,
  visiting: Set<string>,
): ReadonlySet<string> => {
  visiting.add(abs);
  const { program } = parseSync(abs, readFileSync(abs, "utf8"), {
    lang: abs.endsWith(".tsx") ? "tsx" : "ts",
  });
  const typed: TypedBy = {
    local: declaredTypes(program),
    source: (source) => {
      const target = resolve.target(abs, source);
      return target === undefined ? new Set() : typeNamesExportedFrom(target, resolve, visiting);
    },
  };
  const names = new Set(
    program.body.flatMap((statement) => typeNamesOf(statement, typed, resolve, abs)),
  );
  visiting.delete(abs);
  return names;
};

/**
 * The names `file` exports as types alone, each `export type *` counting every name of its module,
 * memoized per absolute path; `visiting` stops cycles.
 */
const typeNamesExportedFrom = (
  file: string,
  resolve: Resolve,
  visiting: Set<string>,
): ReadonlySet<string> => {
  const abs = normalize(file);
  const held = memo.get(abs);
  if (held !== undefined) {
    return held;
  }
  if (!existsSync(abs) || visiting.has(abs)) {
    return new Set();
  }
  const names = parsedTypeNames(abs, resolve, visiting);
  memo.set(abs, names);
  return names;
};

export type { Resolve };
export { clearTypeNamesCache, typeNamesExportedFrom };
