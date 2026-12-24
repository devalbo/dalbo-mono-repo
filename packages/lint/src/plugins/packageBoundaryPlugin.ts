/** From bfg-mono-repo's tooling/scripts/src/lint/packageBoundaryPlugin.ts at 7ce6e0de0. */
import { dirname, join, normalize, relative } from "node:path";
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { ESTree, Rule } from "@oxlint/plugins";
import {
  entryExportsCached,
  isPackageTestFile,
  resolvedSrcImport,
} from "#src/lint/entries/entryExports.ts";
import type { EntryExportMap } from "#src/lint/entries/entryExports.ts";
import { holdsManifest, packageAbove } from "#src/packageFolders.ts";
import type { IsPackageFolder } from "#src/packageFolders.ts";

/**
 * bfg-core's decision 0028: no relative path out of a package, so Turborepo and the layer rule see
 * every dependency in a package.json. And slice-134b: a test imports through the package's entry
 * what the entry already exports, not by a relative path into src; and slice-248: a test imports
 * what it uses from where it is, through no module of its tests/ that only passes names on.
 */

const leavesPackage = (file: string, source: string, isPackageFolder: IsPackageFolder): boolean => {
  const home = packageAbove(dirname(file), isPackageFolder);
  return (
    home !== undefined &&
    source.startsWith(".") &&
    relative(home, join(dirname(file), source)).startsWith("..")
  );
};

const BOUNDARY_MESSAGE =
  "A package imports only its own files, other packages by name and its dependencies, not a relative path out of its package (decision 0028).";

const stringLiteral = (source: ESTree.Expression | null | undefined): string | undefined =>
  source !== null &&
  source !== undefined &&
  source.type === "Literal" &&
  typeof source.value === "string"
    ? source.value
    : undefined;

const stayInPackageWith = (isPackageFolder: IsPackageFolder): Rule =>
  defineRule({
    create: (context) => {
      const check = (node: ESTree.Node, source: ESTree.Expression | null | undefined): void => {
        const value = stringLiteral(source);
        if (value === undefined) {
          return;
        }
        if (leavesPackage(context.filename, value, isPackageFolder)) {
          context.report({ node, message: BOUNDARY_MESSAGE });
        }
      };
      return {
        ImportDeclaration: (node) => {
          check(node, node.source);
        },
        ExportNamedDeclaration: (node) => {
          check(node, node.source);
        },
        ExportAllDeclaration: (node) => {
          check(node, node.source);
        },
        ImportExpression: (node) => {
          check(node, node.source);
        },
      };
    },
  });

const stayInPackage = stayInPackageWith(holdsManifest);

const entryMessage = (name: string, specifier: string): string =>
  `Import "${name}" through "${specifier}", not a relative path into src: the package's entry already exports it.`;

type EntryExportsOf = (packageFolder: string) => EntryExportMap;

type ImportedName = { readonly name: string; readonly node: ESTree.Node };

/** A binding a test imports by name (value or type); default and namespace imports are left alone. */
const importedNames = (node: ESTree.ImportDeclaration): readonly ImportedName[] => {
  const names: ImportedName[] = [];
  const named = node.specifiers.filter((specifier) => specifier.type === "ImportSpecifier");
  for (const specifier of named) {
    const { imported } = specifier;
    if (imported.type === "Identifier") {
      names.push({ name: imported.name, node: specifier });
    } else {
      names.push({ name: imported.value, node: specifier });
    }
  }
  return names;
};

const reportEntryImports = (
  context: {
    readonly filename: string;
    readonly report: (finding: { readonly node: ESTree.Node; readonly message: string }) => void;
  },
  home: string,
  exported: EntryExportMap,
  node: ESTree.ImportDeclaration,
): void => {
  if (node.specifiers.length === 0) {
    return;
  }
  const resolved = resolvedSrcImport(context.filename, stringLiteral(node.source), home);
  if (resolved === undefined) {
    return;
  }
  const from = normalize(resolved);
  for (const { name, node: at } of importedNames(node)) {
    const entry = exported.get(name);
    if (entry !== undefined && entry.files.has(from)) {
      context.report({ node: at, message: entryMessage(name, entry.specifier) });
    }
  }
};

/**
 * A test under tests/ that imports a name from its package's src by a relative path, when the
 * package's exports already publish that name, is refused.
 */
const entryExportedInTestsWith = (
  isPackageFolder: IsPackageFolder,
  entryExportsOf: EntryExportsOf,
): Rule =>
  defineRule({
    create: (context) => {
      const home = packageAbove(dirname(context.filename), isPackageFolder);
      if (home === undefined || !isPackageTestFile(context.filename, home)) {
        return {};
      }
      const exported = entryExportsOf(home);
      if (exported.size === 0) {
        return {};
      }
      return {
        ImportDeclaration: (node) => {
          reportEntryImports(context, home, exported, node);
        },
      };
    },
  });

const entryExportedInTests = entryExportedInTestsWith(holdsManifest, entryExportsCached);

const PASS_THROUGH_MESSAGE =
  "A module in a package's tests/ declares something of its own: one that only passes on other modules' names lets a test reach past the import limit unseen, so a test imports what it uses from where it is (roadmap slice-248).";

/** Whether `statement` only takes or passes on names, declaring nothing of its own. */
const passesOn = (
  statement: ESTree.Statement | ESTree.Directive | ESTree.ModuleDeclaration,
): boolean => statement.type === "ImportDeclaration" || isExportOfOthers(statement);

/** Whether `statement` exports a name declared elsewhere: `export … from`, `export { name }`. */
const isExportOfOthers = (
  statement: ESTree.Statement | ESTree.Directive | ESTree.ModuleDeclaration,
): boolean =>
  statement.type === "ExportAllDeclaration" ||
  (statement.type === "ExportNamedDeclaration" && statement.declaration === null) ||
  (statement.type === "ExportDefaultDeclaration" && statement.declaration.type === "Identifier");

/**
 * A module under a package's tests/ whose every statement imports or passes names on, exporting at
 * least one, is refused (roadmap slice-248; the user, 2026-11-23: "Refuse it", and 2026-11-29:
 * "Every re-export module"): it would let a test import many modules as one.
 */
const noPassThroughInTestsWith = (isPackageFolder: IsPackageFolder): Rule =>
  defineRule({
    create: (context) => {
      const home = packageAbove(dirname(context.filename), isPackageFolder);
      if (home === undefined || !isPackageTestFile(context.filename, home)) {
        return {};
      }
      return {
        Program: (node) => {
          const [first] = node.body;
          if (
            first !== undefined &&
            node.body.every(passesOn) &&
            node.body.some(isExportOfOthers)
          ) {
            context.report({ node: first, message: PASS_THROUGH_MESSAGE });
          }
        },
      };
    },
  });

const noPassThroughInTests = noPassThroughInTestsWith(holdsManifest);

export type { EntryExportsOf };
export {
  leavesPackage,
  stayInPackageWith,
  stayInPackage,
  entryExportedInTestsWith,
  entryExportedInTests,
  noPassThroughInTestsWith,
  noPassThroughInTests,
};
export default definePlugin({
  meta: { name: "boundaries" },
  rules: {
    "stay-in-package": stayInPackage,
    "entry-exported-in-tests": entryExportedInTests,
    "no-pass-through-in-tests": noPassThroughInTests,
  },
});
