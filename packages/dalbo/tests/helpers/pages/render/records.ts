import type { Random } from "dalbo-vitest-preset";
import { fileTextSchema } from "../../../../src/facts/basics/paths.ts";
import type { PageMade } from "../../../../src/commits/checkpoint.contract.ts";
import { type JsonPath, jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import { jsonFilesAt } from "../../../../src/facts/json/jsonFiles.ts";
import { readingAll } from "../../../../src/facts/json/jsonRead.ts";
import { staleIn } from "../../../../src/facts/json/pages/pagesWritten.ts";
import { type DalboFacts, FACTS } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import type { KeptOf } from "../../../../src/facts/store.ts";
import type { PagePath, PageRow } from "../../../../src/pages/paths.ts";
import { JSON_ROOT, jsonStorage, type JsonStorage } from "../../jsonStores.ts";
import { memoryFileOps } from "../../memoryFileOps.ts";
import { madeAlone } from "../madeAlone.ts";

/** The records a render finds (slice-033b, P-RENDER): the logs, and each page right, out of date, gone, by hand or not writable. */

export const FILES = jsonFilesAt(JSON_ROOT);
export const AUTHOR = agentSchema.parse("devalbo");
export const pathOf = (page: PagePath): JsonPath => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);

export const PAGE_STATES = ["right", "out of date", "gone", "by hand", "can't be written"] as const;
type PageState = (typeof PAGE_STATES)[number];

export interface Records {
  readonly storage: JsonStorage;
  readonly states: ReadonlyMap<PagePath, PageState>;
  readonly unwritable: ReadonlySet<JsonPath>;
  /** Named stale before the render, and right already. */
  readonly namedRight: ReadonlySet<PagePath>;
  /** What the logs hold now, as pages are made from it. */
  readonly rows: () => Promise<readonly PageRow[]>;
  /** Each page the logs make now, made alone. */
  readonly made: () => Promise<readonly PageMade[]>;
  readonly stale: () => readonly PagePath[];
}

/** The logs' text, all of it: whether a write has changed them. */
export const logsText = (files: ReadonlyMap<JsonPath, string>): string =>
  [...files]
    .filter(([path]) => FILES.isLog(path))
    .map(([path, text]) => `${path}\n${text}`)
    .toSorted((one, other) => (one < other ? -1 : 1))
    .join("");

/** Made again only when the logs have changed: a render asks at every page. */
const reading = (files: Map<JsonPath, string>) => {
  let [seen, rows, made]: [string | null, readonly PageRow[], readonly PageMade[]] = [null, [], []];
  const read = async () => {
    const text = logsText(files);
    if (text !== seen) {
      const all = await readingAll(memoryFileOps(files).ops, FILES, FACTS, () => {})();
      rows = all.rows.map(({ type, stored }) => ({ type, ...stored }));
      [seen, made] = [text, madeAlone(rows)];
    }
    return { rows, made };
  };
  return {
    rows: async () => (await read()).rows,
    made: async () => (await read()).made,
  };
};

const STATES_BY_CHANCE: readonly PageState[] = [
  ...Array.from({ length: 4 }, () => "out of date" as const),
  "right",
  "right",
  "gone",
  "by hand",
  "can't be written",
];

/** One page put in `state`: its text, as whatever left it so would have. */
const put = (files: Map<JsonPath, string>, page: PagePath, state: PageState): void => {
  const path = pathOf(page);
  if (state === "gone") files.delete(path);
  if (state === "by hand") files.set(path, "kept by hand\n");
  if (state === "out of date" || state === "can't be written") {
    files.set(path, `${files.get(path) ?? ""}a line the template no longer writes\n`);
  }
};

export const recordsBySeed = async (
  random: Random,
  kept: readonly KeptOf<DalboFacts>[],
): Promise<Records> => {
  const storage = jsonStorage();
  const { files } = storage;
  await using store = await storage.open(AUTHOR);
  await store.keep(kept);
  const { rows, made } = reading(files);
  const states = new Map<PagePath, PageState>();
  for (const { page } of await made()) {
    const state = STATES_BY_CHANCE[random.below(STATES_BY_CHANCE.length)] ?? "right";
    states.set(page, state);
    put(files, page, state);
  }
  const pagesIn = (state: PageState) =>
    [...states].flatMap(([page, is]) => (is === state ? [page] : []));
  const namedRight = new Set(pagesIn("right").filter(() => random.below(2) === 0));
  if (namedRight.size > 0) {
    const lines = [...namedRight].map((page) => `${JSON.stringify({ page })}\n`);
    files.set(FILES.pagesStale, fileTextSchema.parse(lines.join("")));
  }
  return {
    storage,
    states,
    unwritable: refusing(files, new Set(pagesIn("can't be written").map((page) => pathOf(page)))),
    namedRight,
    rows,
    made,
    stale: () => staleIn(files.get(FILES.pagesStale) ?? null),
  };
};

/** `files`, each of `unwritable` refused to whoever writes it, as a folder closed to writes does. */
const refusing = (files: Map<JsonPath, string>, unwritable: ReadonlySet<JsonPath>) => {
  const set = files.set.bind(files);
  files.set = (path, text) => {
    if (unwritable.has(path)) throw new Error(`EACCES: permission denied, ${path}`);
    return set(path, text);
  };
  return unwritable;
};
