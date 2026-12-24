/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/sourceSmells.ts at 7ce6e0de0. */
import { dirname, join, posix, resolve } from "node:path";
import type { Inferred } from "@brute-force-games/brands";
import { defineRule } from "@oxlint/plugins";
import type { Context, ESTree, Rule } from "@oxlint/plugins";
import { z } from "zod";
import { exportsSchema } from "#src/consumer/publishedExports.ts";
import { readJson } from "#src/parts.ts";
import { packageFolderAbove } from "./capSmells.ts";

/**
 * code-smells' rules on code (roadmap slice-221): a `let` (the user, 2026-11-17: "i think let is
 * kind of a code smell"), a hand narrowing of an untyped value, an import reaching two or more
 * folders up, and a file reaching into two or more files of one other folder of its package (the
 * same day: "maybe that import type (package vs local files) disparity is a code smell"). Then how
 * a package's modules meet (roadmap slice-307, stage 1;
 * docs/plans/slice-307-exports-and-imports.md; the user, 2026-12-04: "Same folder only
 * (Recommended)", "No barrels but declared exports (Recommended)", "Named exports only, tool files
 * excepted (Recommended)"): an import leaving its folder by `../`, which `#src/…` names instead; a
 * re-export in a file the package's `exports` doesn't name; and a default export outside the files
 * a tool loads by theirs. Counted, a row each, until the sweep brings each to none and the lint
 * refuses them.
 */

const letRule = defineRule({
  create: (context) => ({
    VariableDeclaration: (node) => {
      if (node.kind === "let") {
        context.report({ node, message: "a let" });
      }
    },
  }),
});

/** Whether `node` is `typeof <something>`. */
const isTypeof = (node: ESTree.Node): boolean =>
  node.type === "UnaryExpression" && node.operator === "typeof";

/** Whether `node` is the string `"object"`. */
const isObjectWord = (node: ESTree.Node): boolean =>
  node.type === "Literal" && node.value === "object";

/** The comparisons a narrowing is made with. */
const EQUALITIES: ReadonlySet<string> = new Set<string>(["===", "!==", "==", "!="]);

/** Whether `node` compares a `typeof` with `"object"`, either way round. */
const isObjectTypeof = (node: ESTree.BinaryExpression): boolean =>
  EQUALITIES.has(node.operator) &&
  ((isTypeof(node.left) && isObjectWord(node.right)) ||
    (isTypeof(node.right) && isObjectWord(node.left)));

/** Whether `node` asks `"key" in x`, a key written out. */
const isKeyIn = (node: ESTree.BinaryExpression): boolean =>
  node.operator === "in" && node.left.type === "Literal" && typeof node.left.value === "string";

/** `typeof x === "object"` or `"key" in x`: a value read by hand, where a schema would read it. */
const handNarrowingRule = defineRule({
  create: (context) => ({
    BinaryExpression: (node) => {
      if (isObjectTypeof(node) || isKeyIn(node)) {
        context.report({ node, message: "a hand narrowing" });
      }
    },
  }),
});

/** A node naming a module: an import, a re-export or an `import()`. */
type Importing =
  | ESTree.ImportDeclaration
  | ESTree.ExportNamedDeclaration
  | ESTree.ExportAllDeclaration
  | ESTree.ImportExpression;

/** The module `node` imports or exports from, when it names one in a string. */
const sourceOf = ({ source }: Importing): string | undefined =>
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
    };
  },
});

/** One relative import of a file in another folder: the import, and the folder and file it reaches. */
interface Reach {
  readonly node: ESTree.Node;
  readonly folder: string;
  readonly file: string;
}

/** The folder and file `source`, a relative path, reaches, when it's another folder's. */
const reachOf = (node: Importing): Reach | undefined => {
  const source = sourceOf(node);
  if (source === undefined || !source.startsWith(".")) {
    return undefined;
  }
  const file = posix.normalize(source);
  const folder = posix.dirname(file);
  return folder === "." ? undefined : { node, folder, file };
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
    /** @mutable each import of another folder's file, gathered as the file is walked */
    const reaches: Reach[] = [];
    const gather = (node: Importing): void => {
      const reach = reachOf(node);
      if (reach !== undefined) {
        reaches.push(reach);
      }
    };
    return {
      ImportDeclaration: gather,
      ImportExpression: gather,
      "Program:exit": () => {
        for (const { node, folder } of crowded(reaches)) {
          context.report({ node, message: `one of two or more files reached in ${folder}` });
        }
      },
    };
  },
});

/** A path on disk, as oxlint gives a rule its source file's. */
type SourceFile = Context["filename"];

/** A module path, as an import names it. */
type Specifier = NonNullable<ReturnType<typeof sourceOf>>;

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

const manifestSchema = z.object({ exports: exportsSchema.optional() });

/** Every file a target of `exports` names, its conditions' too. */
const targetsIn = (exports: Inferred<typeof exportsSchema>): readonly SourceFile[] =>
  Object.values(exports).flatMap((target) =>
    typeof target === "string" ? [target] : Object.values(target),
  );

/** The files the package holding `filename` names in its `exports`: none outside a package. */
const entriesOf = (filename: SourceFile): ReadonlySet<SourceFile> => {
  const folder = packageFolderAbove(dirname(filename));
  if (folder === undefined) {
    return new Set();
  }
  const manifest = readJson(join(folder, "package.json"), manifestSchema);
  const exports = manifest.kind === "read" ? (manifest.value.exports ?? {}) : {};
  return new Set(targetsIn(exports).map((target) => resolve(folder, target)));
};

/** A re-export, `export … from` or `export *`, in a file its package's `exports` doesn't name. */
const strayReExportRule = defineRule({
  create: (context) => {
    const check = (node: ESTree.ExportNamedDeclaration | ESTree.ExportAllDeclaration): void => {
      if (node.source !== null && !entriesOf(context.filename).has(resolve(context.filename))) {
        context.report({ node, message: "a re-export outside the package's entries" });
      }
    };
    return { ExportNamedDeclaration: check, ExportAllDeclaration: check };
  },
});

/**
 * The files a tool loads by their default export: a story, a tool's config (`*.config.ts`, a
 * Vitest config `*.vitest.ts`, `vitest.*.ts` or `*Config.ts`, knip's, Storybook's folder), a
 * declarations file (a CSS module's, or the ambient one declaring them), and an oxlint plugin.
 */
const TOOL_FILE =
  /(?:\.stories\.tsx|\.config\.[cm]?ts|\.vitest\.ts|Config\.ts|\.d\.(?:css\.)?ts|Plugin\.ts)$|(?:^|\/)(?:knip|vitest\.[^/]+)\.ts$|(?:^|\/)\.storybook\//u;

/** Whether `node` names its export `default`: `export { x as default }`. */
const isDefaultName = (node: ESTree.ExportNamedDeclaration): boolean =>
  node.specifiers.some(
    ({ exported }) =>
      (exported.type === "Identifier" ? exported.name : exported.value) === "default",
  );

/** A default export, outside the files a tool loads by theirs. */
const defaultExportRule = defineRule({
  create: (context) => {
    if (TOOL_FILE.test(context.filename)) {
      return {};
    }
    return {
      ExportDefaultDeclaration: (node) => {
        context.report({ node, message: "a default export" });
      },
      ExportNamedDeclaration: (node) => {
        if (isDefaultName(node)) {
          context.report({ node, message: "a default export" });
        }
      },
    };
  },
});

export {
  deepImportRule,
  defaultExportRule,
  folderReachRule,
  handNarrowingRule,
  letRule,
  parentImportRule,
  strayReExportRule,
  subfolderImportRule,
};
