import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it } from "vitest";
import { factsOver } from "../../../../src/adapters/facts.ts";
import { configText } from "../../../../src/facts/layout/make.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import type { StoreFolder } from "../../../../src/facts/storeWhere.ts";
import { judgedStoreOf } from "../../../../src/facts/layout/version.ts";
import { JSONL_FS, STORE_FILES, storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { configOf, VERSION_3 } from "../../../helpers/storeConfigs.ts";
import { factsGiven, lockHolder, scratchFolder, sqliteIn } from "../../../helpers/storeFiles.ts";
import { jsonRootSchema } from "../../../../src/facts/json/jsonFiles.ts";
import { migrationNameSchema, storeConfigSchema } from "../../../../src/facts/layout/config.ts";
import { madeStoreOf } from "../../../../src/facts/layout/version.ts";
import type { BackupOf } from "../../../../src/facts/layout/backup.ts";
import { StoreLocked } from "../../../../src/facts/layout/lock.ts";
import { defaultLabelsBlob } from "../../../../src/facts/kinds/files.ts";
import { waitOf } from "../../../helpers/memoryLock.ts";

const AUTHOR = agentSchema.parse("cl-vk7");
const facts = factsOver(factsGiven());

let place: ReturnType<typeof scratchFolder>;
let folder: StoreFolder;
beforeEach(() => {
  place = scratchFolder();
  folder = storeFolderSchema.parse(join(place.folder, "made"));
});

describe("a store made whole (choice 3)", () => {
  it("makes SQLite's file at this dalbo's newest, and closes it, leaving no -wal", async () => {
    await facts.make(folder, "sqlite", AUTHOR);
    expect(readdirSync(folder)).toEqual([STORE_FILES.sqlite]);
    expect((await facts.look(folder)).sqlite).toEqual({ migrations: VERSION_3 });
    expect(facts.known).toEqual(VERSION_3);
  });

  it("makes the author's Evolu database, its tables made by a list", async () => {
    await facts.make(folder, "evolu", AUTHOR);
    expect(
      await facts.authorsIn(judgedStoreOf(folder, { is: "current" }, configOf("parity"))),
    ).toEqual([AUTHOR]);
    expect(existsSync(join(folder, STORE_FILES.sqlite))).toBe(false);
  });
});

describe("the config written (choice 10)", () => {
  it("is two spaces, the schema's order, a line end last, renamed over the old", async () => {
    await facts.writeConfig(folder, configOf("sqlite"));
    await facts.writeConfig(folder, configOf("parity"));
    const text = readFileSync(join(folder, STORE_FILES.config), "utf8");
    expect(text).toBe(configText(configOf("parity")));
    expect(text).toMatch(/^\{\n {2}"format": 1,\n {2}"repo": \{/u);
    expect(text.endsWith("}\n")).toBe(true);
    expect(readdirSync(folder)).toEqual([STORE_FILES.config]);
    expect((await facts.look(folder)).config).toMatchObject({
      is: "read",
      config: configOf("parity"),
    });
  });
});

describe("the lock through the facts (choice 2)", () => {
  it("is held, giving what its body gave, and not held while another process keeps it", async () => {
    expect(await facts.holdingLock(folder, () => Promise.resolve(7))).toEqual({
      held: true,
      value: 7,
    });
    const short = factsOver(factsGiven({ lockWait: waitOf(50) }));
    const other = await lockHolder(folder);
    try {
      const started = Date.now();
      expect(await short.holdingLock(folder, () => Promise.resolve(7))).toEqual({
        held: false,
      });
      expect(Date.now() - started).toBeLessThan(2000);
    } finally {
      await other.release();
    }
  });

  it("throws what isn't another's hold", async () => {
    await facts.holdingLock(folder, () => Promise.resolve(null));
    writeFileSync(join(folder, STORE_FILES.lock), "x".repeat(200));
    await expect(facts.holdingLock(folder, () => Promise.resolve(null))).rejects.toThrow(
      "file is not a database",
    );
  });
});

describe("the wait, given to what else waits for the store (slice-033, Design 1)", () => {
  it("is the backup's and the bring-up's, SQLite held past it, and nothing is left whole", async () => {
    await facts.make(folder, "sqlite", AUTHOR);
    const short = factsOver(factsGiven({ lockWait: waitOf(20) }));
    using holder = new DatabaseSync(sqliteIn(folder));
    holder.exec("PRAGMA locking_mode = EXCLUSIVE; BEGIN IMMEDIATE; CREATE TABLE held (x); COMMIT;");
    const of: BackupOf = { repo: "a/repo", id: null, store: "sqlite" };
    await expect(short.backUp(folder, of, Date.now())).rejects.toThrow(StoreLocked);
    expect((await short.backups(folder, of)).whole).toEqual([]);
    const by = {
      runner: AUTHOR,
      migration: migrationNameSchema.parse("20261220162356_facts"),
      labelsBlob: await defaultLabelsBlob(),
    };
    await expect(short.bringUp(folder, "sqlite", by)).rejects.toThrow(StoreLocked);
  });
});

describe("a lost SQLite file filled apart (choice 9)", () => {
  it("deletes one a stopped copy left, makes it current, and puts it in place once done", async () => {
    const left = join(folder, STORE_FILES.filling);
    mkdirSync(left, { recursive: true });
    writeFileSync(join(left, STORE_FILES.sqlite), "part of a store");
    const filling = await facts.fillSqlite(folder);
    expect(filling.store.folder).toBe(left);
    expect((await facts.look(storeFolderSchema.parse(left))).sqlite).toEqual({
      migrations: VERSION_3,
    });
    await filling.done();
    expect(readdirSync(folder)).toEqual([STORE_FILES.sqlite]);
    expect((await facts.look(folder)).sqlite).toEqual({ migrations: VERSION_3 });
  });
});

describe("the JSON store's folder made (slice-003a3, Design 6)", () => {
  it("makes it under the root the judged config names, there from then on, and again changes nothing", async () => {
    const root = jsonRootSchema.parse(join(folder, "records"));
    const [entry] = configOf(JSONL_FS).stores;
    if (entry?.type !== JSONL_FS) throw new Error("a config of the JSON store has its entry");
    const config = storeConfigSchema.parse({
      ...configOf(JSONL_FS),
      stores: [{ ...entry, config: { root } }],
    });
    await facts.writeConfig(folder, config);
    expect((await facts.look(folder))[JSONL_FS]).toBe("absent");
    expect(await facts.makeJson(madeStoreOf(folder, config))).toEqual({ root, made: true });
    expect((await facts.look(folder))[JSONL_FS]).toBe("there");
    expect(await facts.makeJson(madeStoreOf(folder, config))).toEqual({ root, made: false });
    expect(readdirSync(join(root, "store"))).toEqual([]);
  });

  it("is refused where no config names a root", async () => {
    await expect(facts.makeJson(madeStoreOf(folder, null))).rejects.toThrow(
      "only at a root a config names",
    );
  });
});
