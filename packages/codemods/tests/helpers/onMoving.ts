import { mkdir, readdir, readFile, realpath, symlink, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { folderPathSchema, type RepoPath, repoPathSchema } from "dalbo-limits";
import { answers } from "dalbo-version-control/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import type { CodemodAround, Saving } from "#src/codemod.contract.ts";
import type {
  MovingAround,
  MovingAsked,
  MovingRefused,
  MovingReport,
} from "#src/moving.contract.ts";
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
    imports: { "#src/*": "./src/*", "#tests/*": "./tests/*" },
  });
/** Three packages: `b` and `c` use `a` by its name, and `c` is where things are moved to. */
const AROUND: Files = {
  "pnpm-workspace.yaml": "packages:\n  - packages/*\n",
  "package.json": JSON.stringify({ name: "root", type: "module" }),
  "packages/a/package.json": packageOf("a"),
  "packages/a/tsconfig.json": CONFIG,
  "packages/b/package.json": packageOf("b"),
  "packages/b/tsconfig.json": CONFIG,
  "packages/c/package.json": packageOf("c"),
  "packages/c/tsconfig.json": CONFIG,
};

/** The real zod: a schema's known by a mark that only it makes. */
const ZOD = dirname(fileURLToPath(import.meta.resolve("zod")));

/** `a` where `b` and `c` find it by name, as pnpm links one of our own: the root is a real path, or TypeScript has each file of `a` twice. */
const linked = async (root: CodemodAround["root"]): Promise<void> => {
  for (const user of ["packages/b/node_modules", "packages/c/node_modules"]) {
    await mkdir(join(root, user), { recursive: true });
    await symlink(join(root, "packages/a"), join(root, user, "a"));
  }
  await mkdir(join(root, "node_modules"), { recursive: true });
  await symlink(ZOD, join(root, "node_modules/zod"));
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
  /** Files there that git doesn't keep, as a run that was stopped leaves them. */
  readonly unkept?: readonly RepoPath[];
  /** Files git still has that aren't on the disk, as half a move leaves them. */
  readonly gone?: readonly RepoPath[];
  /** What git says in place of what it would. */
  readonly git?: Partial<Pick<MovingAround, "files" | "keeps" | "notCommitted">>;
  /** What a run with `--write` is told of whoever else is running. Nobody is, where it isn't given. */
  readonly alone?: MovingAround["alone"];
}

const writeAll = async (root: CodemodAround["root"], files: Files): Promise<void> => {
  for (const [path, text] of Object.entries(files)) {
    const at = join(root, path);
    await mkdir(dirname(at), { recursive: true });
    await writeFile(at, text);
  }
};

/** Every file there is, but what's installed: what git would list. */
const listed = async (root: CodemodAround["root"]): Promise<readonly RepoPath[]> => {
  const there = await readdir(root, { recursive: true, withFileTypes: true });
  return there
    .filter((entry) => entry.isFile() && !entry.parentPath.includes("node_modules"))
    .map((entry) => repoPathSchema.parse(relative(root, join(entry.parentPath, entry.name))))
    .toSorted((one, two) => one.localeCompare(two));
};

/** Every TypeScript file under `packages`: read from the folder, since a move makes new ones. */
const readAll = async (root: CodemodAround["root"]): Promise<Files> => {
  const every = await listed(root);
  const paths = every.filter((path) => path.startsWith("packages/") && path.endsWith(".ts"));
  const texts = await Promise.all(paths.map((path) => readFile(join(root, path), "utf8")));
  return Object.fromEntries(paths.map((path, at) => [path, texts[at] ?? ""]));
};

export const movingWorkspace = async (files: Files): Promise<MovingWorkspace> => {
  const folder = await realpath(tempFolder("moving-"));
  const root = folderPathSchema.parse(folder);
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
          return answers(changing.filter((file) => how?.notCommitted?.includes(file) ?? false));
        },
        format: (saved) => {
          formatted.push(saved);
          return Promise.resolve();
        },
        files: async () => {
          const there = await listed(root);
          return answers([...there, ...(how?.gone ?? [])]);
        },
        keeps: (file) => answers(!(how?.unkept?.includes(file) ?? false)),
        alone: how?.alone ?? ((alone) => alone()),
        ...how?.git,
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
