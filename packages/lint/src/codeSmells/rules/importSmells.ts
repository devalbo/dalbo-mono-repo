/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/sourceSmells.ts at 7ce6e0de0. */
import { dirname, relative, resolve } from "node:path";
import { defineRule } from "@oxlint/plugins";
import type { Context, ESTree, Rule } from "@oxlint/plugins";
import { defaultBranded } from "dalbo-brands";
import { z } from "zod";
import { reachedFrom } from "#src/imports/reachedBy.ts";
import { manifestOver } from "./manifests.ts";
import type { ManifestAt } from "./manifests.ts";

/**
 * code-smells' rules on how a package's files import one another: one reaching two or more folders up; a file reaching
 * into two or more files of one other folder; one leaving its folder by `../`, or going into a subfolder by `./`, either
 * of which `#src/…` names instead; and a re-export in a file the package's `exports` doesn't name (bfg's user, 2026-12-04:
 * "Same folder only (Recommended)", "No barrels but declared exports (Recommended)").
 */

/** A path on disk, as oxlint gives a rule its source file's. */
type SourceFile = Context["filename"];

/** A module path, as an import names it. */
type Specifier = ESTree.StringLiteral["value"];

/** A node naming a module: an import, a re-export, an `import()` or a type's. */
type Importing =
  | ESTree.ImportDeclaration
  | ESTree.ExportNamedDeclaration
  | ESTree.ExportAllDeclaration
  | ESTree.ImportExpression
  | ESTree.TSImportType;

/** The module `node` imports or exports from, when it names one in a string. */
const sourceOf = ({ source }: Importing): Specifier | undefined =>
  source?.type === "Literal" && typeof source.value === "string" ? source.value : undefined;

/** A relative path reaching two or more folders up. */
const DEEP = /^(?:\.\.\/){2,}/u;

/** An import reaching two or more folders up, `../../x.ts`. */
const deepImportRule = defineRule({
  create: (context) => {
    const check = (node: Importing): void => {
      if (DEEP.test(sourceOf(node) ?? "")) {
        context.report({ node, message: "an import two or more folders up" });
      }
    };
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
      TSImportType: check,
    };
  },
});

/** One import of a file in another folder: the import, and the folder and file it reaches. */
interface Reach {
  readonly node: ESTree.Node;
  readonly folder: SourceFile;
  readonly file: SourceFile;
}

/** The folder and file `node`, in the file at `from`, reaches by a dot or by name, when it's another folder's. */
const reachOf = (from: SourceFile, node: Importing): Reach | undefined => {
  const source = sourceOf(node);
  const file = source === undefined ? null : reachedFrom(from, source);
  if (file === null) {
    return undefined;
  }
  const folder = dirname(file);
  return folder === dirname(from) ? undefined : { node, folder, file };
};

/** The reaches into a folder whose files `reaches` takes two or more of. */
const crowded = (reaches: readonly Reach[]): readonly Reach[] => {
  const folders = new Set(
    [...Map.groupBy(reaches, ({ folder }) => folder)]
      .filter(([, each]) => new Set(each.map(({ file }) => file)).size >= 2)
      .map(([folder]) => folder),
  );
  return reaches.filter(({ folder }) => folders.has(folder));
};

/**
 * Each import of a file taking two or more files of one other folder (`lobby.ts` of `game/`'s).
 * Re-exports aren't counted: a folder's entry exporting its files is what the fix points at.
 */
const folderReachRule = defineRule({
  create: (context) => {
    /** Each import of another folder's file, gathered as the file is walked. */
    const reaches: Reach[] = [];
    const gather = (node: Importing): void => {
      const reach = reachOf(context.filename, node);
      if (reach !== undefined) {
        reaches.push(reach);
      }
    };
    return {
      ImportDeclaration: gather,
      ImportExpression: gather,
      "Program:exit": () => {
        for (const { node, folder } of crowded(reaches)) {
          context.report({
            node,
            message: `one of two or more files reached in ${relative(context.cwd, folder)}`,
          });
        }
      },
    };
  },
});

/** A rule reporting each import, re-export and `import()` whose path `leaves` says, as `message`. */
const leavingRule = (leaves: (source: Specifier) => boolean, message: Specifier): Rule =>
  defineRule({
    create: (context) => {
      const check = (node: Importing): void => {
        const source = sourceOf(node);
        if (source !== undefined && leaves(source)) {
          context.report({ node, message });
        }
      };
      return {
        ImportDeclaration: check,
        ExportNamedDeclaration: check,
        ExportAllDeclaration: check,
        ImportExpression: check,
        TSImportType: check,
      };
    },
  });

/** An import, re-export or `import()` leaving its folder by `../`. */
const parentImportRule = leavingRule(
  (source) => source.startsWith("../"),
  "an import leaving its folder by ../",
);

/** A relative path going down into a subfolder: `./encoding/base64url.ts`. */
const SUBFOLDER = /^\.\/[^/]+\//u;

/**
 * An import, re-export or `import()` going into a subfolder by `./`, which leaves its folder as
 * `../` does (code-style-rule-56, strict; the user, 2026-12-05: "i'm fine with keeping it strict",
 * slice-307g): written by the package's alias, `#src/encoding/base64url.ts`.
 */
const subfolderImportRule = leavingRule(
  (source) => SUBFOLDER.test(source),
  "an import into a subfolder by ./",
);

const targetSchema = defaultBranded("ExportTarget", z.string().min(1)).schema();
/** A package's `exports`: the file each of its entries names, or one for each condition. */
const entryNameSchema = defaultBranded("ExportEntry", z.string()).schema();
const manifestSchema = z.object({
  exports: z
    .record(entryNameSchema, z.union([targetSchema, z.record(entryNameSchema, targetSchema)]))
    .default({}),
});

/** The files the package holding `filename` names in its `exports`: none outside a package, nor where they can't be read. */
const entriesOf = (filename: SourceFile, manifestAt: ManifestAt): ReadonlySet<SourceFile> => {
  const held = manifestOver(filename, manifestAt);
  if (held === null) return new Set();
  const exports = manifestSchema.safeParse(held.json).data?.exports ?? {};
  const targets = Object.values(exports).flatMap((target) =>
    typeof target === "string" ? [target] : Object.values(target),
  );
  return new Set(targets.map((target) => resolve(held.folder, target)));
};

/** A re-export, `export … from` or `export *`, in a file its package's `exports` doesn't name. */
const strayReExportRule = (manifestAt: ManifestAt): Rule =>
  defineRule({
    create: (context) => {
      const check = (node: ESTree.ExportNamedDeclaration | ESTree.ExportAllDeclaration): void => {
        if (
          node.source !== null &&
          !entriesOf(context.filename, manifestAt).has(resolve(context.filename))
        ) {
          context.report({ node, message: "a re-export outside the package's entries" });
        }
      };
      return { ExportNamedDeclaration: check, ExportAllDeclaration: check };
    },
  });

export {
  deepImportRule,
  folderReachRule,
  parentImportRule,
  strayReExportRule,
  subfolderImportRule,
};
