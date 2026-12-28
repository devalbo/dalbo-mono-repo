import { dalbo, freshWorkspace, type RealRun } from "#tests/helpers/realDalbo.ts";
import { type FactTypeName, type FilePath, filePathSchema } from "dalbo-facts";
import { readdir, readFile } from "node:fs/promises";
import { expect } from "vitest";
import { delimiter, join } from "node:path";
import type { GitByHand } from "#tests/helpers/git/gitByHand.ts";
import { standInRepo } from "#tests/helpers/git/standIn/standInRepo.ts";

/** One JSON store with its pages, and real dalbos run on it at once (slice-033c). */

export type Words = Parameters<typeof dalbo>[1];
export type Word = Words[number];
type Texts = readonly Word[];

/** As many at once as a repo has clankers; more would try the machine's speed, which is for the stress cases. */
export const FIVE: readonly Word[] = ["one", "two", "three", "four", "five"];

export interface Opened {
  /** Its git, the stand-in, by hand. */
  readonly git: GitByHand;
  /** The workspace, and `records` in it. */
  readonly folder: FilePath;
  readonly root: FilePath;
  /** A zip in the workspace imported as its JSON store. */
  readonly importing: (zip: Word) => Promise<RealRun>;
  readonly run: (by: Word, ...words: Words) => Promise<RealRun>;
}

/** A workspace with no store yet, its JSON store and pages to be in `records`, git stood in, and what runs dalbo there. */
export const unopened = async (): Promise<Opened> => {
  const workspace = await freshWorkspace();
  const git = await standInRepo(workspace);
  const { PATH: before = "" } = process.env;
  const PATH = `${git.path}${delimiter}${before}`;
  return {
    git: git.git,
    folder: workspace,
    root: filePathSchema.parse(join(workspace, "records")),
    run: (by, ...words) => dalbo(workspace, words, { DALBO_AUTHOR: by, PATH }),
    importing: (zip) =>
      dalbo(workspace, ["facts", "import", zip, "--root", "records"], {
        DALBO_AUTHOR: "devalbo",
        DALBO_STORE: "jsonl-fs",
        PATH,
      }),
  };
};
/** The same, its store set up. */
export const opened = async (): Promise<Opened> => {
  const store = await unopened();
  const init = await store.run("devalbo", "init", "--store", "jsonl-fs", "--root", "records");
  expect(init).toMatchObject({ code: 0 });
  return store;
};

/** How many rows of a type there are, by the logs themselves. */
export const countIn = async (root: FilePath, type: FactTypeName): Promise<Texts["length"]> => {
  const files = await readdir(join(root, "store"), { recursive: true });
  const logs = files.filter((file) => file.endsWith(".log.jsonl"));
  const texts = await Promise.all(logs.map((log) => readFile(join(root, "store", log), "utf8")));
  return texts.join("").split(`"type":"${type}"`).length - 1;
};

/** That every page is as the rows make it, and nothing is left to be paged. */
export const expectPagesRight = async ({ run, root }: Opened): Promise<void> => {
  const checked = await run("cl-a", "pages", "render", "--check");
  const files = await readdir(join(root, "store"), { recursive: true });
  expect(checked).toMatchObject({ code: 0 });
  expect(files.filter((file) => /pages-to-write.|pages-stale/u.test(file))).toStrictEqual([]);
};
