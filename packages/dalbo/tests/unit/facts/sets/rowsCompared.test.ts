import { cp, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  agentSchema,
  factId,
  type FilePath,
  filePathSchema,
  JSONL_FS,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import { NODE_TIMING, sliceAddedFact, snapshot } from "dalbo-facts/shared-test";
import { evoluFolderSchema } from "dalbo-store-evolu";
import { jsonRootSchema } from "dalbo-store-json";
import { DALBO_SQLITE, makeSqliteStore, sqliteFileSchema } from "dalbo-store-sqlite";
import { tempFolder } from "dalbo-vitest-preset";
import type { Migration } from "../../../../src/facts/layout/config.ts";
import { writeConfig } from "../../../../src/facts/layout/make.ts";
import { logsOf, rootOf } from "../../../helpers/jsonStoreHeld.ts";
import { storeOf } from "../../../helpers/realDalbo.ts";
import { evoluAlone, sqliteAs } from "../../../helpers/sets/parityStores.ts";
import { differencesSaid, rowsCompared } from "../../../helpers/sets/rowsCompared.ts";
import { type RowsCompared, rowCountSchema } from "../../../helpers/sets/sets.contract.ts";
import { configOf, type Held, VERSION_3, VERSION_4 } from "../../../helpers/storeConfigs.ts";

/** Every row compared across the three stores (slice-031d, ROWS-1 and ROWS-2), on real ones, each written alone. */

const AUTHOR = agentSchema.parse("agent-a");
const AS_THEY_ARE = { putIn: null, broken: false };
const STORES = ["sqlite", "evolu", JSONL_FS] as const;
type One = (typeof STORES)[number];

/** Each row's name, by the store it's in: `first` and `second` in every one, unless a test says. */
type Names = Readonly<Record<One, readonly string[]>>;
const ALIKE: Names = { sqlite: ["first"], evolu: ["first"], [JSONL_FS]: ["first"] };

/** The row a name stands for, `~` before it for the same row with its name kept wrongly: its id's still the right one's. */
const rowOf = async (name: string) => {
  const right = sliceAddedFact({ sliceName: name.replace("~", "") });
  const fact = name.startsWith("~") ? sliceAddedFact({ sliceName: "kept wrongly" }) : right;
  return { id: await factId(right, AUTHOR), author: AUTHOR, fact };
};

const configured = async (
  workspace: FilePath,
  held: Held = "trio",
  version: Migration | undefined = VERSION_4.at(-1),
) => {
  const config = configOf(held, null, version);
  const stores = config.stores.map((entry) =>
    entry.type === JSONL_FS
      ? { ...entry, config: { root: jsonRootSchema.parse(rootOf(workspace)) } }
      : entry,
  );
  await writeConfig(storeFolderSchema.parse(storeOf(workspace)), { ...config, stores });
};

/** A workspace whose three stores hold `names`, each store written behind the others. */
const holding = async (empty: FilePath, names: Names): Promise<FilePath> => {
  const workspace = filePathSchema.parse(tempFolder("rows-"));
  await cp(empty, workspace, { recursive: true });
  await configured(workspace);
  const store = storeOf(workspace);
  const rows = (one: One) => Promise.all(names[one].map((name) => rowOf(name)));
  const sqlite = sqliteAs(sqliteFileSchema.parse(join(store, "dalbo-db.sqlite")), AUTHOR);
  await sqlite.keep(await rows("sqlite"));
  await sqlite[Symbol.asyncDispose]();
  const evolu = await evoluAlone(evoluFolderSchema.parse(join(store, "dalbo-db-evolu")), AUTHOR);
  await evolu.keep(await rows("evolu"));
  await evolu[Symbol.asyncDispose]();
  const lines = (await rows(JSONL_FS)).map(({ id, author, fact }) => ({ ...fact, id, author }));
  const days = join(logsOf(workspace), "days");
  await mkdir(days, { recursive: true });
  const text = lines.map((line) => `${JSON.stringify(line)}\n`).join("");
  if (text !== "") await writeFile(join(days, "2026-12-23.log.jsonl"), text);
  return workspace;
};

let empty: FilePath;
beforeAll(async () => {
  empty = filePathSchema.parse(tempFolder("rows-empty-"));
  await mkdir(storeOf(empty), { recursive: true });
  const file = sqliteFileSchema.parse(join(storeOf(empty), "dalbo-db.sqlite"));
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
});

/** The ids that differ, each with the stores that hold the row at all; what it is where none does. */
const told = (said: RowsCompared) =>
  said.is === "differ"
    ? said.differences.map(({ id, rows }) => [id, STORES.filter((one) => rows[one] !== null)])
    : said;

describe("every row, across the three stores", () => {
  it("is alike where each keeps the same, a null left out or not", async () => {
    const names = { ...ALIKE, sqlite: ["first", "second"], evolu: ["second", "first"] };
    const workspace = await holding(empty, { ...names, [JSONL_FS]: ["first", "second"] });
    expect(await rowsCompared(workspace, AS_THEY_ARE)).toEqual({ is: "alike", rows: 2 });
  });

  it.each(STORES)("differs where %s keeps a field wrongly", async (one) => {
    const workspace = await holding(empty, { ...ALIKE, [one]: ["~first"] });
    const { id } = await rowOf("first");
    const said = await rowsCompared(workspace, AS_THEY_ARE);
    expect(told(said)).toEqual([[id, [...STORES]]]);
    const shown = said.is === "differ" ? differencesSaid(said.differences).split("\n") : [];
    expect(shown.slice(0, 2)).toEqual([
      "the stores don't hold the same rows: 1 differs",
      `  ${id}`,
    ]);
    expect(shown.filter((line) => line.includes("kept wrongly"))).toEqual([
      expect.stringMatching(new RegExp(`^ {4}${one} +\\{"atTime":`, "u")),
    ]);
  });

  it.each(STORES)("differs where %s hasn't one", async (one) => {
    const workspace = await holding(empty, { ...ALIKE, [one]: [] });
    const { id } = await rowOf("first");
    expect(told(await rowsCompared(workspace, AS_THEY_ARE))).toEqual([
      [id, STORES.filter((each) => each !== one)],
    ]);
  });
});

/** The JSON store alone said to hold `left` rows, put in by hand. */
const putIn = (left: number) => ({
  broken: false,
  putIn: { store: JSONL_FS, left: rowCountSchema.parse(left) } as const,
});

describe("a scenario that ends with its stores apart", () => {
  const APART = { ...ALIKE, [JSONL_FS]: ["first", "by hand", "and another"] };

  it("is let by with as many rows in that store alone as it said, and no more or fewer", async () => {
    const workspace = await holding(empty, APART);
    expect(await rowsCompared(workspace, putIn(2))).toEqual({ is: "alike", rows: 1 });
    expect(await rowsCompared(workspace, putIn(1))).toMatchObject({ is: "differ" });
    expect(await rowsCompared(workspace, putIn(3))).toMatchObject({ is: "differ" });
  });

  it("is still held to every row in two or more", async () => {
    const workspace = await holding(empty, { ...APART, evolu: ["~first"] });
    const { id } = await rowOf("first");
    expect(told(await rowsCompared(workspace, putIn(2)))).toEqual([[id, [...STORES]]]);
  });
});

describe("a store that isn't looked at", () => {
  it("is one of SQLite and Evolu, one a migration behind, and one broken by hand; none changed", async () => {
    const workspace = await holding(empty, { ...ALIKE, evolu: [] });
    const whyNot = async (apart = AS_THEY_ARE) => {
      const before = snapshot(workspace);
      const said = await rowsCompared(workspace, apart);
      expect(snapshot(workspace)).toEqual(before);
      return said.is === "not-looked-at" ? said.why : said.is;
    };
    expect(await whyNot({ ...AS_THEY_ARE, broken: true })).toBe("broken-by-hand");
    await configured(workspace, "parity");
    expect(await whyNot()).toBe("not-all-together");
    await configured(workspace, "trio", VERSION_3.at(-1));
    expect(await whyNot()).toBe("not-current");
    await configured(workspace);
    expect(told(await rowsCompared(workspace, AS_THEY_ARE))).toHaveLength(1);
  });
});
