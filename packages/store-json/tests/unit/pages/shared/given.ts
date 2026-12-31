import { type FileOps, type JsonPath, jsonPathSchema } from "#src/fileOps.ts";
import {
  JSON_ROOT,
  logged,
  type MemoryFileOps,
  memoryFileOps,
  type renderingOf,
} from "#shared-test/index.ts";
import type { PagePath, PageRow } from "dalbo-store-interface";
import { jsonFilesAt } from "#src/jsonFiles.ts";
import { manyPages } from "#tests/helpers/manyPages.ts";
import { measureValueSchema } from "dalbo-facts";
import { pagesMade } from "#tests/helpers/madeUp.ts";
import type { steppedClock } from "dalbo-facts/shared-test";

/** slice-033b, Design 1: a render that lets the lock go between its turns, and the pages it makes. */

type SteppedClock = ReturnType<typeof steppedClock>;
type Files = MemoryFileOps["files"];
type Rendering = NonNullable<Parameters<ReturnType<typeof renderingOf>>[1]>;
type WhileFree = NonNullable<Rendering["whileFree"]>;

const FILES: Readonly<ReturnType<typeof jsonFilesAt>> = jsonFilesAt(JSON_ROOT);
const at = (page: PagePath): JsonPath => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const rowsFor = (folders: 1 | 2 | 3, pages: 1 | 2 | 3 | 5 | 40): readonly PageRow[] =>
  manyPages(measureValueSchema.parse(folders), measureValueSchema.parse(pages));

/** The rows' own logs in memory, and each page they make as `state` has it. */
const storeOf = (rows: readonly PageRow[], state: "none" | "right"): MemoryFileOps => {
  const memory = memoryFileOps(new Map(), new Set());
  logged(memory.files, rows);
  if (state === "right")
    for (const { page, text } of pagesMade(rows)) memory.files.set(at(page), text);
  return memory;
};

/** `ops` whose every page written takes `ms` by `clock`. */
const slowed = (
  ops: FileOps,
  clock: Pick<SteppedClock, "sleep">,
  ms: Parameters<SteppedClock["sleep"]>[0],
): FileOps => ({
  ...ops,
  writeWhole: async (path, text) => {
    if (path.endsWith(".md")) await clock.sleep(ms);
    await ops.writeWhole(path, text);
  },
});

/** Each page that isn't as the logs now make it. */
const wrongIn = (files: Pick<Files, "get">, rows: readonly PageRow[]): readonly PagePath[] =>
  pagesMade(rows)
    .filter(({ page, text }) => files.get(at(page)) !== text)
    .map(({ page }) => page);

/** A write while the lock is free: its rows in their logs and their pages written, as the rows make them. */
const writes = (files: Files, before: readonly PageRow[], rows: readonly PageRow[]): void => {
  logged(files, rows);
  for (const { page, text } of pagesMade([...before, ...rows])) {
    if (!pagesMade(before).some((had) => had.page === page && had.text === text)) {
      files.set(at(page), text);
    }
  }
};

/** `run` once the lock has been taken twice, and at no other time it's free. */
const afterTwo =
  (run: () => void): WhileFree =>
  (taken) => {
    if (taken === 2) run();
  };

export { FILES, at, rowsFor, storeOf, slowed, wrongIn, writes, afterTwo };
