/** From bfg-mono-repo's tooling/scripts/src/lint/entries/namesExported.ts at 7ce6e0de0. */
import { normalize } from "node:path";
import { parseSync } from "oxc-parser";
import type { Node } from "oxc-parser";
import type { Kind, Name } from "#src/plugins/syntax.ts";
import { moduleFileBeside } from "./sourceFiles.ts";
import type { NameFiles, Path, Walk } from "./sourceFiles.ts";
import { typeNamesExportedFrom } from "./typeNamesExported.ts";
import type { Resolve } from "./typeNamesExported.ts";

/**
 * Names a TypeScript file exports, each to the absolute files in that name's export chain (the
 * defining file and each re-exporter). Follows `export *` and `export { … } from`. Each file is read
 * once a walk, so a diamond (two barrels re-exporting one leaf) keeps the leaf's names on every route.
 */

/** A name a file exports, and one or more files of its chain. */
type Exported = readonly [name: Name, files: readonly Path[]];

type NamedExport = Extract<Node, { readonly type: "ExportNamedDeclaration" }>;
type StarExport = Extract<Node, { readonly type: "ExportAllDeclaration" }>;

/** The file being read, the walk it's in, and the files that walk is in the middle of, so a cycle ends. */
interface At {
  readonly file: Path;
  readonly walk: Walk;
  readonly visiting: ReadonlySet<Path>;
}

/** What an identifier or a string names; nothing for a pattern, `export const { a } = …`. */
const wordOf = (node: Node): readonly Name[] => {
  if (node.type === "Identifier") {
    return [node.name];
  }
  return node.type === "Literal" && typeof node.value === "string" ? [node.value] : [];
};

/** `node`'s name, exported by `files`. */
const exportedAs = (node: Node, files: readonly Path[]): readonly Exported[] =>
  wordOf(node).map((name) => [name, files]);

const starExported = (statement: StarExport, at: At): readonly Exported[] => {
  if (statement.exported !== null) {
    return exportedAs(statement.exported, [at.file]);
  }
  const target = moduleFileBeside(at.walk.files, at.file, statement.source.value);
  if (target === undefined) {
    return [];
  }
  const typesAlone =
    statement.exportKind === "type"
      ? typeNamesExportedFrom(target, at.walk, resolveBy(at))
      : undefined;
  return [...namesIn(target, at.walk, at.visiting)]
    .filter(([name]) => typesAlone === undefined || typesAlone.has(name))
    .map(([name, files]) => [name, [at.file, ...files]]);
};

/** The names of `export { … } from` a module there is: each with the chain it has there, or that module alone. */
const passedOn = (statement: NamedExport, target: Path, at: At): readonly Exported[] => {
  const names = namesIn(target, at.walk, at.visiting);
  return statement.specifiers.flatMap(({ local, exported }) => {
    const chain = wordOf(local).flatMap((name) => [...(names.get(name) ?? [target])]);
    return exportedAs(exported, [at.file, ...chain]);
  });
};

const specifiersExported = (statement: NamedExport, at: At): readonly Exported[] => {
  const target =
    statement.source === null
      ? undefined
      : moduleFileBeside(at.walk.files, at.file, statement.source.value);
  return target === undefined
    ? statement.specifiers.flatMap(({ exported }) => exportedAs(exported, [at.file]))
    : passedOn(statement, target, at);
};

/** A declaration of one thing, by its own name. */
const NAMED: ReadonlySet<Kind> = new Set<Kind>([
  "FunctionDeclaration",
  "ClassDeclaration",
  "TSTypeAliasDeclaration",
  "TSInterfaceDeclaration",
  "TSEnumDeclaration",
]);

/**
 * The names a declaration gives. Left out (false negatives, low risk): `export declare function`
 * (TSDeclareFunction), `export namespace`, and `export const { a } = …`.
 */
const declaredBy = ({ declaration }: NamedExport): readonly Name[] => {
  if (declaration?.type === "VariableDeclaration") {
    return declaration.declarations.flatMap(({ id }) => wordOf(id));
  }
  const named = declaration !== null && NAMED.has(declaration.type);
  return named && declaration.id !== null ? wordOf(declaration.id) : [];
};

const exportedBy = (statement: Node, at: At): readonly Exported[] => {
  if (statement.type === "ExportAllDeclaration") {
    return starExported(statement, at);
  }
  return statement.type === "ExportNamedDeclaration"
    ? [
        ...specifiersExported(statement, at),
        ...declaredBy(statement).map((name): Exported => [name, [at.file]]),
      ]
    : [];
};

/** Each name once, with every file any of `exported` gives it. */
const byName = (exported: readonly Exported[]): NameFiles =>
  new Map(
    [...Map.groupBy(exported, ([name]) => name)].map(([name, each]) => [
      name,
      new Set(each.flatMap(([, files]) => files)),
    ]),
  );

const namesIn = (file: Path, walk: Walk, visiting: ReadonlySet<Path>): NameFiles => {
  const path = normalize(file);
  if (!walk.files.has(path) || visiting.has(path)) {
    return new Map();
  }
  return walk.names.at(path, () => {
    const at: At = { file: path, walk, visiting: new Set([...visiting, path]) };
    const { program } = parseSync(path, walk.files.read(path));
    return byName(program.body.flatMap((statement) => exportedBy(statement, at)));
  });
};

/** Every name `file` exports, each to the files in its export chain, following re-exports. */
export const namesExportedFrom = (file: Path, walk: Walk): NameFiles =>
  namesIn(file, walk, new Set());

/**
 * What the type-names walk reads of this module: a file's every name, and a re-export's file. An
 * `export type *` exports only its module's type names for a value's use (typeNamesExported.ts).
 */
const resolveBy = ({ walk, visiting }: At): Resolve => ({
  all: (file) => namesIn(file, walk, visiting).keys(),
  target: (file, source) => moduleFileBeside(walk.files, file, source.value),
});
