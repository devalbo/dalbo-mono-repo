/** From bfg-mono-repo's tooling/scripts/src/lint/packageBoundaryPlugin.ts at 7ce6e0de0. */
import { dirname, join, relative } from "node:path";
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { Context, ESTree, Plugin, Rule } from "@oxlint/plugins";
import { manifestOver } from "#src/codeSmells/rules/manifests.ts";
import type { ManifestAt } from "#src/codeSmells/rules/manifests.ts";
import {
  entryExportsOver,
  isPackageTestFile,
  resolvedSrcImport,
} from "#src/plugins/entries/entryExports.ts";
import type { EntryExportMap } from "#src/plugins/entries/entryExports.ts";
import type { Path, SourceFiles } from "#src/plugins/entries/sourceFiles.ts";
import { textAt } from "./syntax.ts";
import type { Name, SourceText } from "./syntax.ts";

/**
 * No relative path out of a package, so moon and package-rules see every dependency in a
 * package.json. And a test imports through the package's entry what the entry already exports, not
 * by a relative path into src, and what it uses from where it is, through no module of its tests/
 * that only passes names on.
 */

const leavesPackage = (file: Path, source: SourceText, manifestAt: ManifestAt): boolean => {
  const home = manifestOver(file, manifestAt)?.folder;
  return (
    home !== undefined &&
    source.startsWith(".") &&
    relative(home, join(dirname(file), source)).startsWith("..")
  );
};

const BOUNDARY_MESSAGE =
  "A package imports only its own files, other packages by name and its dependencies, not a relative path out of its package.";

const stayInPackageWith = (manifestAt: ManifestAt): Rule =>
  defineRule({
    create: (context) => {
      const check = (node: ESTree.Node, source: ESTree.Expression | null | undefined): void => {
        const value = textAt(source);
        if (value === undefined) {
          return;
        }
        if (leavesPackage(context.filename, value, manifestAt)) {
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

const entryMessage = (name: Name, specifier: SourceText): SourceText =>
  `Import "${name}" through "${specifier}", not a relative path into src: the package's entry already exports it.`;

interface ImportedName {
  readonly name: Name;
  readonly node: ESTree.Node;
}

/** A binding a test imports by name (value or type); default and namespace imports are left alone. */
const importedNames = (node: ESTree.ImportDeclaration): readonly ImportedName[] =>
  node.specifiers
    .filter((specifier) => specifier.type === "ImportSpecifier")
    .map((specifier) => {
      const { imported } = specifier;
      const name = imported.type === "Identifier" ? imported.name : imported.value;
      return { name, node: specifier };
    });

/** What a test's package publishes, and how its files are read. */
interface Published {
  readonly home: Path;
  readonly files: SourceFiles;
  readonly exported: EntryExportMap;
}

const reportEntryImports = (
  context: Readonly<Pick<Context, "filename" | "report">>,
  { home, files, exported }: Published,
  node: ESTree.ImportDeclaration,
): void => {
  const from = resolvedSrcImport({ files, home }, context.filename, node.source.value);
  if (from === undefined) {
    return;
  }
  for (const { name, node: at } of importedNames(node)) {
    const entry = exported.get(name);
    if (entry?.files.has(from) === true) {
      context.report({ node: at, message: entryMessage(name, entry.specifier) });
    }
  }
};

/**
 * A test under tests/ that imports a name from its package's src by a relative path, when the
 * package's exports already publish that name, is refused.
 */
const entryExportedInTestsWith = (manifestAt: ManifestAt, files: SourceFiles): Rule => {
  const entryExportsOf = entryExportsOver(files);
  return defineRule({
    create: (context) => {
      const manifest = manifestOver(context.filename, manifestAt);
      if (manifest === null || !isPackageTestFile(context.filename, manifest.folder)) {
        return {};
      }
      const exported = entryExportsOf(manifest);
      return {
        ImportDeclaration: (node) => {
          reportEntryImports(context, { home: manifest.folder, files, exported }, node);
        },
      };
    },
  });
};

const PASS_THROUGH_MESSAGE =
  "A module in a package's tests/ declares something of its own: one that only passes on other modules' names lets a test reach past the import limit unseen, so a test imports what it uses from where it is.";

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
 * least one, is refused (bfg's user, 2026-11-23: "Refuse it", and 2026-11-29: "Every re-export
 * module"): it would let a test import many modules as one.
 */
const noPassThroughInTestsWith = (manifestAt: ManifestAt): Rule =>
  defineRule({
    create: (context) => {
      const home = manifestOver(context.filename, manifestAt)?.folder;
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

/** The plugin, over `files` and the packages `manifestAt` finds: bin/boundariesPlugin.ts gives it the disk's. */
const boundariesPluginBy = (manifestAt: ManifestAt, files: SourceFiles): Plugin =>
  definePlugin({
    meta: { name: "boundaries" },
    rules: {
      "stay-in-package": stayInPackageWith(manifestAt),
      "entry-exported-in-tests": entryExportedInTestsWith(manifestAt, files),
      "no-pass-through-in-tests": noPassThroughInTestsWith(manifestAt),
    },
  });

export {
  boundariesPluginBy,
  entryExportedInTestsWith,
  leavesPackage,
  noPassThroughInTestsWith,
  stayInPackageWith,
};
