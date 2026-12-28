import { ModuleResolutionKind, Project } from "ts-morph";

/**
 * A workspace in memory: `files`, by path, read as the repo's packages are (bundler resolution,
 * `.ts` in each import), so a codemod's tests touch no disk. A file that isn't TypeScript (a
 * package.json) is written beside them, outside the project's sources.
 */
const inMemoryProject = (files: Readonly<Record<string, string>>): Project => {
  const project = new Project({
    useInMemoryFileSystem: true,
    compilerOptions: {
      allowImportingTsExtensions: true,
      moduleResolution: ModuleResolutionKind.Bundler,
      noEmit: true,
    },
  });
  for (const [path, text] of Object.entries(files)) {
    if (path.endsWith(".ts")) {
      project.createSourceFile(path, text);
    } else {
      project.getFileSystem().writeFileSync(path, text);
    }
  }
  project.saveSync();
  return project;
};

/** The text of `path` in `project`. */
const textOf = (project: Project, path: string): string =>
  project.getSourceFileOrThrow(path).getFullText();

/** Two files: one declaring `greeting` and exporting it in a list, one importing and using it. */
const GREETING_FILES = {
  "/a/words.ts": 'const greeting = "hello";\nexport { greeting };\n',
  "/b/use.ts":
    'import { greeting } from "../a/words.ts";\nexport const loud = greeting.toUpperCase();\n',
};

/**
 * A package with a file to move, `src/schemas/keys.ts`, which imports a sibling; imported by a
 * sibling of its folder, a test, and the package's index.ts, which re-exports it; and a second
 * package beside it.
 */
const MOVE_FILES = {
  "/pkg/package.json": "{}",
  "/pkg/src/schemas/keys.ts": 'import { text } from "./text.ts";\nexport const key = text;\n',
  "/pkg/src/schemas/text.ts": 'export const text = "t";\n',
  "/pkg/src/signing.ts": 'import { key } from "./schemas/keys.ts";\nexport const signed = key;\n',
  "/pkg/src/index.ts": 'export { key } from "./schemas/keys.ts";\n',
  "/pkg/tests/keys.test.ts": 'import { key } from "../src/schemas/keys.ts";\nvoid key;\n',
  "/other/package.json": "{}",
  "/other/src/index.ts": "export const other = 1;\n",
};

/**
 * A package whose `./dev` entry is a file in its own `src/` (as the workspace's packages are),
 * found under node_modules by its name, and a second package importing it by that name.
 */
const ENTRY_FILES = {
  "/node_modules/@t/pkg/package.json": JSON.stringify({
    name: "@t/pkg",
    exports: { "./dev": "./src/dev/index.ts" },
    publishConfig: {
      exports: { "./dev": { types: "./dist/dev/index.d.ts", default: "./dist/dev/index.js" } },
    },
  }),
  "/node_modules/@t/pkg/src/dev/index.ts": "export const dev = 1;\n",
  "/app/package.json": "{}",
  "/app/src/use.ts": 'import { dev } from "@t/pkg/dev";\nexport const used = dev;\n',
};

export { ENTRY_FILES, GREETING_FILES, MOVE_FILES, inMemoryProject, textOf };
