import { VERSION_3, VERSION_4 } from "dalbo-store-sqlite/shared-test";
import { mkdirSync } from "node:fs";
import { cp, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  agentSchema,
  factId,
  type FilePath,
  filePathSchema,
  JSONL_FS,
  storeFolderSchema,
  TEN_SECONDS,
  jsonRootSchema,
} from "dalbo-facts";
import { NODE_TIMING, sliceAddedFact, snapshot } from "dalbo-facts/shared-test";
import { evoluFolderSchema } from "dalbo-store-evolu";
import { DALBO_SQLITE, makeSqliteStore, sqliteFileSchema } from "dalbo-store-sqlite";
import { tempFolder } from "dalbo-vitest-preset";
import type { Migration } from "dalbo-store-interface";
import { writeConfig } from "#src/adapters/opening/make.ts";
import { logsOf, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { evoluAlone, sqliteAs } from "#tests/helpers/sets/parityStores.ts";
import { differencesSaid, rowsCompared } from "#tests/helpers/sets/rowsCompared.ts";
import { type RowsCompared, rowCountSchema } from "#tests/helpers/sets/sets.contract.ts";
import { configOf, type Held } from "#tests/helpers/storeConfigs.ts";

/** Every row compared across the three stores (slice-031d, ROWS-1 and ROWS-2), on real ones, each written alone. */

const AUTHOR = agentSchema.parse("agent-a");
const AS_THEY_ARE = { putIn: null, broken: false };
type One = "sqlite" | "evolu" | typeof JSONL_FS;
const STORES: readonly One[] = ["sqlite", "evolu", JSONL_FS];

/** The rows these tests keep, `~` before one kept wrongly. */
type Named = "first" | "second" | "by hand" | "and another" | "~first";

/** Each row's name, by the store it's in: `first` and `second` in every one, unless a test says. */
type Names = Readonly<Record<One, readonly Named[]>>;
const ALIKE: Names = { sqlite: ["first"], evolu: ["first"], [JSONL_FS]: ["first"] };

/** The row a name stands for, `~` before it for the same row with its name kept wrongly: its id's still the right one's. */
const rowOf = async (name: Named) => {
  const right = sliceAddedFact({ sliceName: name.replace("~", "") });
  const fact = name.startsWith("~") ? sliceAddedFact({ sliceName: "kept wrongly" }) : right;
  const id = await factId(right, AUTHOR);
  return { id, author: AUTHOR, fact };
};

const configuredAs = async (workspace: FilePath, held: Held, version: Migration | undefined) => {
  const config = configOf(held, null, version);
  const stores = config.stores.map((entry) =>
    entry.type === JSONL_FS
      ? { ...entry, config: { root: jsonRootSchema.parse(rootOf(workspace)) } }
      : entry,
  );
  await writeConfig(storeFolderSchema.parse(storeOf(workspace)), { ...config, stores });
};

/** The same, the trio at this dalbo's newest. */
const configured = (workspace: FilePath) => configuredAs(workspace, "trio", VERSION_4.at(-1));

/** A workspace whose SQLite store is made, with no row in it: each test's is a copy. */
const emptyWorkspace = () => {
  const empty = filePathSchema.parse(tempFolder("rows-empty-"));
  mkdirSync(storeOf(empty), { recursive: true });
  const file = sqliteFileSchema.parse(join(storeOf(empty), "dalbo-db.sqlite"));
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  return empty;
};
const EMPTY = emptyWorkspace();

/** A workspace whose three stores hold `names`, each store written behind the others. */
const holding = async (names: Names): Promise<FilePath> => {
  const workspace = filePathSchema.parse(tempFolder("rows-"));
  await cp(EMPTY, workspace, { recursive: true });
  await configured(workspace);
  const store = storeOf(workspace);
  const rows = (one: One) => Promise.all(names[one].map((name) => rowOf(name)));
  const sqlite = sqliteAs(sqliteFileSchema.parse(join(store, "dalbo-db.sqlite")), AUTHOR);
  const all = await rows("sqlite");
  await sqlite.keep(all);
  await sqlite[Symbol.asyncDispose]();
  const evolu = await evoluAlone(evoluFolderSchema.parse(join(store, "dalbo-db-evolu")), AUTHOR);
  const evoluRows = await rows("evolu");
  await evolu.keep(evoluRows);
  await evolu[Symbol.asyncDispose]();
  const jsonRows = await rows(JSONL_FS);
  const lines = jsonRows.map(({ id, author, fact }) => ({ ...fact, id, author }));
  const days = join(logsOf(workspace), "days");
  await mkdir(days, { recursive: true });
  const text = lines.map((line) => `${JSON.stringify(line)}\n`).join("");
  if (text !== "") await writeFile(join(days, "2026-12-23.log.jsonl"), text);
  return workspace;
};

/** The ids that differ, each with the stores that hold the row at all; what it is where none does. */
const told = (said: RowsCompared) =>
  said.is === "differ"
    ? said.differences.map(({ id, rows }) => [id, STORES.filter((one) => rows[one] !== null)])
    : said;

/** The differences as they're said, a line each; none where none were found. */
const linesOf = (said: RowsCompared) =>
  said.is === "differ" ? differencesSaid(said.differences).split("\n") : [];

/** Why a workspace wasn't looked at; what was found where it was. */
const whyNot = (said: RowsCompared) => (said.is === "not-looked-at" ? said.why : said.is);

describe("every row, across the three stores", () => {
  it("is alike where each keeps the same, a null left out or not", async () => {
    // Arrange
    const both: readonly Named[] = ["first", "second"];
    const workspace = await holding({
      sqlite: both,
      evolu: both.toReversed(),
      [JSONL_FS]: both,
    });

    // Act, Assert
    await expect(rowsCompared(workspace, AS_THEY_ARE)).resolves.toStrictEqual({
      is: "alike",
      rows: 2,
    });
  });

  it.each(STORES)("differs where %s keeps a field wrongly", async (one) => {
    // Arrange
    const workspace = await holding({ ...ALIKE, [one]: ["~first"] });
    const { id } = await rowOf("first");

    // Act
    const said = await rowsCompared(workspace, AS_THEY_ARE);

    // Assert
    expect(told(said)).toStrictEqual([[id, [...STORES]]]);
    const shown = linesOf(said);
    expect(shown.slice(0, 2)).toStrictEqual([
      "the stores don't hold the same rows: 1 differs",
      `  ${id}`,
    ]);
    expect(shown.filter((line) => line.includes("kept wrongly"))).toStrictEqual([
      expect.stringMatching(new RegExp(`^ {4}${one} +\\{"atTime":`, "u")),
    ]);
  });

  it.each(STORES)("differs where %s hasn't one", async (one) => {
    // Arrange
    const workspace = await holding({ ...ALIKE, [one]: [] });
    const { id } = await rowOf("first");

    // Act, Assert
    const compared = await rowsCompared(workspace, AS_THEY_ARE);
    expect(told(compared)).toStrictEqual([[id, STORES.filter((each) => each !== one)]]);
  });
});

/** The JSON store alone said to hold `left` rows, put in by hand. */
const putIn = (left: 1 | 2 | 3): Parameters<typeof rowsCompared>[1] => ({
  broken: false,
  putIn: { store: JSONL_FS, left: rowCountSchema.parse(left) },
});

describe("a scenario that ends with its stores apart", () => {
  const APART: Names = { ...ALIKE, [JSONL_FS]: ["first", "by hand", "and another"] };

  it("is let by with as many rows in that store alone as it said, and no more or fewer", async () => {
    // Arrange
    const workspace = await holding(APART);

    // Act, Assert
    await expect(rowsCompared(workspace, putIn(2))).resolves.toStrictEqual({
      is: "alike",
      rows: 1,
    });
    await expect(rowsCompared(workspace, putIn(1))).resolves.toMatchObject({ is: "differ" });
    await expect(rowsCompared(workspace, putIn(3))).resolves.toMatchObject({ is: "differ" });
  });

  it("is still held to every row in two or more", async () => {
    // Arrange
    const workspace = await holding({ ...APART, evolu: ["~first"] });
    const { id } = await rowOf("first");

    // Act, Assert
    const compared = await rowsCompared(workspace, putIn(2));
    expect(told(compared)).toStrictEqual([[id, [...STORES]]]);
  });
});

describe("a store that isn't looked at", () => {
  it("is one of SQLite and Evolu, one a migration behind, and one broken by hand; none changed", async () => {
    // Arrange
    const workspace = await holding({ ...ALIKE, evolu: [] });
    const looked = async (apart: Parameters<typeof rowsCompared>[1]) => {
      const before = snapshot(workspace);
      const said = await rowsCompared(workspace, apart);
      expect(snapshot(workspace)).toStrictEqual(before);
      return whyNot(said);
    };

    // Act, Assert
    await expect(looked({ ...AS_THEY_ARE, broken: true })).resolves.toBe("broken-by-hand");

    // Arrange
    await configuredAs(workspace, "parity", VERSION_4.at(-1));

    // Act, Assert
    await expect(looked(AS_THEY_ARE)).resolves.toBe("not-all-together");

    // Arrange
    await configuredAs(workspace, "trio", VERSION_3.at(-1));

    // Act, Assert
    await expect(looked(AS_THEY_ARE)).resolves.toBe("not-current");

    // Arrange
    await configured(workspace);

    // Act, Assert
    const compared = await rowsCompared(workspace, AS_THEY_ARE);
    expect(told(compared)).toHaveLength(1);
  });
});
