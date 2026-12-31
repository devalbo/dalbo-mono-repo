import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  type FileText,
  fileTextSchema,
  folderPathSchema,
  type RepoPath,
  repoPathSchema,
} from "dalbo-limits";
import { answers } from "dalbo-version-control/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import type { MovingAround } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";

/** A file of a made-up repo: its path from the root, and what's in it. */
export type Written = readonly [path: Text, text: Text];

/** What a run did to a made-up repo besides its files: what it asked and had formatted, each time. */
export interface MadeRepo extends MovingAround {
  readonly asked: readonly (readonly RepoPath[])[];
  readonly formatted: readonly (readonly RepoPath[])[];
  readonly textOf: (path: Text) => FileText;
}

/** A workspace of one package, `packages/one`, and `files`, in a folder of its own. `dirty` are those not committed. */
export const madeRepo = (files: readonly Written[], dirty: readonly RepoPath[]): MadeRepo => {
  const root = folderPathSchema.parse(tempFolder("codemods-"));
  const all: readonly Written[] = [
    ["pnpm-workspace.yaml", "packages:\n  - packages/*\n  - archive/old\n"],
    ["packages/one/package.json", '{ "name": "one" }'],
    ...files,
  ];
  for (const [path, text] of all) {
    const at = join(root, path);
    mkdirSync(dirname(at), { recursive: true });
    writeFileSync(at, text);
  }
  const asked: (readonly RepoPath[])[] = [];
  const formatted: (readonly RepoPath[])[] = [];
  return {
    root,
    asked,
    formatted,
    notCommitted: (paths) => {
      asked.push(paths);
      return answers(paths.filter((path) => dirty.includes(path)));
    },
    files: () => answers(all.map(([path]) => repoPathSchema.parse(path))),
    keeps: (path) => answers(all.some(([each]) => each === path)),
    alone: (run) => run(),
    format: (paths) => {
      formatted.push(paths);
      return Promise.resolve();
    },
    textOf: (path) => {
      const at = join(root, repoPathSchema.parse(path));
      return fileTextSchema.parse(readFileSync(at, "utf8"));
    },
  };
};
