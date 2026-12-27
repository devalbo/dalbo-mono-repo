import { dalbo, freshWorkspace, type RealRun } from "#tests/helpers/realDalbo.ts";
import { type FactTypeName, type FilePath, filePathSchema } from "dalbo-facts";
import { readdir, readFile } from "node:fs/promises";
import { expect } from "vitest";
import { join } from "node:path";

/** One JSON store with its pages, and real dalbos run on it at once (slice-033c). */

export type Words = Parameters<typeof dalbo>[1];
export type Word = Words[number];
type Texts = readonly Word[];

/** As many at once as a repo has clankers; more would try the machine's speed, which is for the stress cases. */
export const FIVE: readonly Word[] = ["one", "two", "three", "four", "five"];

export interface Opened {
  readonly root: FilePath;
  readonly run: (by: Word, ...words: Words) => Promise<RealRun>;
}

/** A workspace whose JSON store and pages are in `records`, and what runs dalbo there. */
export const opened = async (): Promise<Opened> => {
  const workspace = await freshWorkspace();
  const run: Opened["run"] = (by, ...words) => dalbo(workspace, words, { DALBO_AUTHOR: by });
  const init = await run("devalbo", "init", "--store", "jsonl-fs", "--root", "records");
  expect(init).toMatchObject({ code: 0 });
  return { run, root: filePathSchema.parse(join(workspace, "records")) };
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
