/** From bfg-mono-repo's tooling/scripts/src/lint/entries/namesExported.ts at 7ce6e0de0. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { parseSync } from "oxc-parser";
import type { Node, Program } from "oxc-parser";
import { clearTypeNamesCache, typeNamesExportedFrom } from "./typeNamesExported.ts";
import type { Resolve } from "./typeNamesExported.ts";

/**
 * Names a TypeScript file exports, each to the absolute files in that name's export chain (the
 * defining file and each re-exporter). Follows `export *` and `export { … } from`. Memoized per
 * file so a diamond (two barrels re-exporting one leaf) keeps the leaf's names on every route.
 */

/** Names a file exports, each to the absolute files in that name's export chain. */
type NameFiles = Map<string, Set<string>>;

const memo = new Map<string, NameFiles>();

/** Clears the per-file memo (tests). */
const clearNamesExportedCache = (): void => {
  memo.clear();
  clearTypeNamesCache();
};

/** The module file `from` names beside `fromFile`, when it exists on disk. */
const moduleFileBeside = (fromFile: string, from: string): string | undefined => {
  const base = join(dirname(fromFile), from);
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    join(base, "index.ts"),
    join(base, "index.tsx"),
  ]) {
    if (existsSync(candidate)) {
      return normalize(candidate);
    }
  }
  return undefined;
};

const literalPath = (node: Node): string | undefined =>
  node.type === "Literal" && typeof node.value === "string" ? node.value : undefined;

const identifierName = (node: Node): string | undefined =>
  node.type === "Identifier" ? node.name : undefined;

const addName = (names: NameFiles, name: string, files: Iterable<string>): void => {
  let held = names.get(name);
  if (held === undefined) {
    held = new Set();
    names.set(name, held);
  }
  for (const file of files) {
    held.add(file);
  }
};

const addExported = (names: NameFiles, node: Node, files: Iterable<string>): void => {
  const fromIdentifier = identifierName(node);
  if (fromIdentifier !== undefined) {
    addName(names, fromIdentifier, files);
    return;
  }
  const fromLiteral = literalPath(node);
  if (fromLiteral !== undefined) {
    addName(names, fromLiteral, files);
  }
};

/** The file an `export * from` or `export { … } from` source names beside `abs`, when it resolves. */
const starTargetBeside = (abs: string, source: Node): string | undefined => {
  const sourcePath = literalPath(source);
  return sourcePath === undefined ? undefined : moduleFileBeside(abs, sourcePath);
};

/** The module a re-export names, and the names it exports. */
type ReexportSource = { readonly file: string; readonly names: NameFiles };

const chainForLocal = (abs: string, source: ReexportSource, local: string): readonly string[] => {
  const chain = source.names.get(local);
  return chain === undefined ? [abs, source.file] : [abs, ...chain];
};

const collectStarExport = (
  statement: Extract<Node, { readonly type: "ExportAllDeclaration" }>,
  abs: string,
  visiting: Set<string>,
  names: NameFiles,
): void => {
  if (statement.exported !== null) {
    addExported(names, statement.exported, [abs]);
    return;
  }
  const target = starTargetBeside(abs, statement.source);
  if (target === undefined) {
    return;
  }
  const typesAlone =
    statement.exportKind === "type"
      ? typeNamesExportedFrom(target, RESOLVE, new Set<string>())
      : undefined;
  for (const [name, files] of namesExportedFrom(target, visiting)) {
    if (typesAlone === undefined || typesAlone.has(name)) {
      addName(names, name, [abs, ...files]);
    }
  }
};

const collectReexportSpecifiers = (
  statement: Extract<Node, { readonly type: "ExportNamedDeclaration" }>,
  abs: string,
  source: ReexportSource,
  names: NameFiles,
): void => {
  for (const specifier of statement.specifiers) {
    const local =
      specifier.local.type === "Identifier" ? specifier.local.name : specifier.local.value;
    addExported(names, specifier.exported, chainForLocal(abs, source, local));
  }
};

const collectNamedSpecifiers = (
  statement: Extract<Node, { readonly type: "ExportNamedDeclaration" }>,
  abs: string,
  visiting: Set<string>,
  names: NameFiles,
): void => {
  if (statement.source === null) {
    for (const specifier of statement.specifiers) {
      addExported(names, specifier.exported, [abs]);
    }
    return;
  }
  const target = starTargetBeside(abs, statement.source);
  if (target === undefined) {
    for (const specifier of statement.specifiers) {
      addExported(names, specifier.exported, [abs]);
    }
    return;
  }
  collectReexportSpecifiers(
    statement,
    abs,
    { file: target, names: namesExportedFrom(target, visiting) },
    names,
  );
};

const collectVariableNames = (declaration: Node, abs: string, names: NameFiles): void => {
  if (declaration.type !== "VariableDeclaration") {
    return;
  }
  for (const declarator of declaration.declarations) {
    addExported(names, declarator.id, [abs]);
  }
};

/**
 * Binding forms the collector names. Left out (false negatives, low risk): `export declare
 * function` (TSDeclareFunction), `export namespace`, and `export const { a } = …` (ObjectPattern
 * ids aren't Identifiers here).
 */
const isBindingDeclaration = (declaration: Node): boolean =>
  declaration.type === "FunctionDeclaration" ||
  declaration.type === "ClassDeclaration" ||
  declaration.type === "TSTypeAliasDeclaration" ||
  declaration.type === "TSInterfaceDeclaration" ||
  declaration.type === "TSEnumDeclaration";

const collectBindingDeclaration = (declaration: Node, abs: string, names: NameFiles): void => {
  if (!isBindingDeclaration(declaration) || !("id" in declaration) || declaration.id === null) {
    return;
  }
  addExported(names, declaration.id, [abs]);
};

const collectDeclaredNames = (
  statement: Extract<Node, { readonly type: "ExportNamedDeclaration" }>,
  abs: string,
  names: NameFiles,
): void => {
  if (statement.declaration === null) {
    return;
  }
  collectVariableNames(statement.declaration, abs, names);
  collectBindingDeclaration(statement.declaration, abs, names);
};

const collectFromProgram = (program: Program, abs: string, visiting: Set<string>): NameFiles => {
  const names: NameFiles = new Map();
  for (const statement of program.body) {
    if (statement.type === "ExportAllDeclaration") {
      collectStarExport(statement, abs, visiting, names);
    } else if (statement.type === "ExportNamedDeclaration") {
      collectNamedSpecifiers(statement, abs, visiting, names);
      if (statement.source === null) {
        collectDeclaredNames(statement, abs, names);
      }
    }
  }
  return names;
};

/** The names `abs` exports, read from its source, `abs` among `visiting` while its re-exports are. */
const namesParsedFrom = (abs: string, visiting: Set<string>): NameFiles => {
  visiting.add(abs);
  const source = readFileSync(abs, "utf8");
  const lang = abs.endsWith(".tsx") ? "tsx" : "ts";
  const { program } = parseSync(abs, source, { lang });
  const names = collectFromProgram(program, abs, visiting);
  visiting.delete(abs);
  return names;
};

/**
 * Every name `file` exports, each to the files in its export chain, following re-exports.
 * Memoized per absolute path; `visiting` only stops cycles.
 */
const namesExportedFrom = (file: string, visiting: Set<string>): NameFiles => {
  const abs = normalize(file);
  const held = memo.get(abs);
  if (held !== undefined) {
    return held;
  }
  if (!existsSync(abs) || visiting.has(abs)) {
    return new Map();
  }
  const names = namesParsedFrom(abs, visiting);
  memo.set(abs, names);
  return names;
};

/**
 * What the type-names walk reads of this module: a file's every name, and a re-export's file. An
 * `export type *` exports only its module's type names for a value's use (typeNamesExported.ts).
 */
const RESOLVE: Resolve = {
  all: (file) => namesExportedFrom(file, new Set<string>()).keys(),
  target: (abs, source) => starTargetBeside(abs, source),
};

export type { NameFiles };
export { clearNamesExportedCache, moduleFileBeside, starTargetBeside, namesExportedFrom };
