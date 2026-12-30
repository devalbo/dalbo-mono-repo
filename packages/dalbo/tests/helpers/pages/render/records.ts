import type { PageMade, PagePath, PageRow } from "dalbo-store-interface";
import type { Random } from "dalbo-vitest-preset";
import {
  type FileText,
  fileTextSchema,
  type DalboFacts,
  FACTS,
  agentSchema,
  type KeptOf,
} from "dalbo-facts";
import { type JsonPath, jsonPathSchema, jsonFilesAt, readingAll } from "dalbo-store-json";
import { jsonStorage } from "#tests/helpers/jsonStores.ts";
import {
  JSON_ROOT,
  type JsonStorage,
  memoryFileOps,
  staleNamesIn,
} from "dalbo-store-json/shared-test";
import { madeAlone } from "#tests/helpers/pages/madeAlone.ts";

/** The records a render finds (slice-033b, P-RENDER): the logs, and each page right, out of date, gone, by hand or not writable. */

type Files = JsonStorage["files"];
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
export const logsText = (files: Files): FileText =>
  fileTextSchema.parse(
    [...files]
      .filter(([path]) => FILES.isLog(path))
      .map(([path, text]) => `${path}\n${text}`)
      .toSorted((one, other) => (one < other ? -1 : 1))
      .join(""),
  );

/** Made again only when the logs have changed: a render asks at every page. */
const reading = (files: Files) => {
  let [seen, rows, made]: [FileText | null, readonly PageRow[], readonly PageMade[]] = [
    null,
    [],
    [],
  ];
  const read = async () => {
    const text = logsText(files);
    if (text !== seen) {
      const all = await readingAll(memoryFileOps(files, new Set()).ops, FILES, FACTS, () => {})();
      rows = all.rows.map(({ type, stored }) => ({ type, ...stored }));
      [seen, made] = [text, madeAlone(rows)];
    }
    return { rows, made };
  };
  return {
    rows: async () => {
      const text = await read();
      return text.rows;
    },
    made: async () => {
      const text = await read();
      return text.made;
    },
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
const put = (files: Files, page: PagePath, state: PageState): void => {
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
  const everyPage = await made();
  for (const { page } of everyPage) {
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
    stale: () => staleNamesIn({ files }),
  };
};

/** `files`, each of `unwritable` refused to whoever writes it, as a folder closed to writes does. */
const refusing = (files: Files, unwritable: ReadonlySet<JsonPath>) => {
  const set = files.set.bind(files);
  files.set = (path, text) => {
    if (unwritable.has(path)) throw new Error(`EACCES: permission denied, ${path}`);
    return set(path, text);
  };
  return unwritable;
};
