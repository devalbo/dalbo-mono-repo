import { mkdir, readdir, readFile, symlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { folderPathSchema, type RepoPath } from "dalbo-limits";
import { tempFolder } from "dalbo-vitest-preset";
import type { CodemodAround, Saving } from "#src/codemod.contract.ts";
import type { MovingAsked, MovingRefused, MovingReport } from "#src/moving.contract.ts";
import { runMoving } from "#src/run/runMoving.ts";
import type { Files, Source } from "./onFiles.ts";

/** `move` and `rename` on a small workspace of a test's own (slice-064b). Git and the formatter are given, never run. */

const CONFIG = JSON.stringify({
  compilerOptions: {
    strict: true,
    module: "nodenext",
    target: "esnext",
    noEmit: true,
    allowImportingTsExtensions: true,
  },
  include: ["**/*.ts"],
});
const packageOf = (name: Source): Source =>
  JSON.stringify({
    name,
    type: "module",
    exports: { ".": "./src/index.ts" },
    imports: { "#src/*.ts": "./src/*.ts", "#tests/*.ts": "./tests/*.ts" },
  });
/** Two packages, `b` using `a` by its name. */
const AROUND: Files = {
  "pnpm-workspace.yaml": "packages:\n  - packages/*\n",
  "package.json": JSON.stringify({ name: "root", type: "module" }),
  "packages/a/package.json": packageOf("a"),
  "packages/a/tsconfig.json": CONFIG,
  "packages/b/package.json": packageOf("b"),
  "packages/b/tsconfig.json": CONFIG,
};

/** `a` where `b` finds it by name, as pnpm links one of our own. */
const linked = async (root: CodemodAround["root"]): Promise<void> => {
  await mkdir(join(root, "packages/b/node_modules"), { recursive: true });
  await symlink(join(root, "packages/a"), join(root, "packages/b/node_modules/a"));
};

export interface MovingRan {
  readonly answer: MovingReport | MovingRefused;
  /** Every file under `packages`, by its path, as it is after: one that moved is at its new place alone. */
  readonly after: Files;
  readonly askedOfGit: readonly (readonly RepoPath[])[];
  readonly formatted: readonly (readonly RepoPath[])[];
}

export interface MovingWorkspace {
  readonly root: CodemodAround["root"];
  readonly run: (asked: MovingAsked, how?: MovingHow) => Promise<MovingRan>;
}
export interface MovingHow {
  readonly saving?: Saving;
  readonly notCommitted?: readonly RepoPath[];
}

const writeAll = async (root: CodemodAround["root"], files: Files): Promise<void> => {
  for (const [path, text] of Object.entries(files)) {
    const at = join(root, path);
    await mkdir(dirname(at), { recursive: true });
    await writeFile(at, text);
  }
};

/** Every TypeScript file under `packages`: read from the folder, since a move makes new ones. */
const readAll = async (root: CodemodAround["root"]): Promise<Files> => {
  const names = await readdir(join(root, "packages"), { recursive: true });
  const paths = names
    .filter((name) => name.endsWith(".ts") && !name.includes("node_modules"))
    .map((name) => `packages/${name}`)
    .toSorted((one, two) => one.localeCompare(two));
  const texts = await Promise.all(paths.map((path) => readFile(join(root, path), "utf8")));
  return Object.fromEntries(paths.map((path, at) => [path, texts[at] ?? ""]));
};

export const movingWorkspace = async (files: Files): Promise<MovingWorkspace> => {
  const root = folderPathSchema.parse(tempFolder("moving-"));
  await writeAll(root, { ...AROUND, ...files });
  await linked(root);
  return {
    root,
    run: async (asked, how) => {
      const askedOfGit: (readonly RepoPath[])[] = [];
      const formatted: (readonly RepoPath[])[] = [];
      const answer = await runMoving(asked, how?.saving ?? "writes", {
        root,
        notCommitted: (changing) => {
          askedOfGit.push(changing);
          return Promise.resolve(
            changing.filter((file) => how?.notCommitted?.includes(file) ?? false),
          );
        },
        format: (saved) => {
          formatted.push(saved);
          return Promise.resolve();
        },
      });
      const after = await readAll(root);
      return { answer, after, askedOfGit, formatted };
    },
  };
};

/** One run, on a workspace of its own. */
export const movedOn = async (
  files: Files,
  asked: MovingAsked,
  how?: MovingHow,
): Promise<MovingRan> => {
  const { run } = await movingWorkspace(files);
  return run(asked, how);
};
