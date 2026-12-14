import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { factsOver } from "../../../../src/adapters/facts.ts";
import { configText } from "../../../../src/facts/layout/make.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import type { StoreFolder } from "../../../../src/facts/storeWhere.ts";
import { judgedStoreOf } from "../../../../src/facts/layout/version.ts";
import { STORE_FILES, storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { configOf, VERSION_2 } from "../../../helpers/storeConfigs.ts";
import { lockHolder, SAID_NOTHING, scratchFolder } from "../../../helpers/storeFiles.ts";

const AUTHOR = agentSchema.parse("cl-vk7");
const facts = factsOver({ once: () => null }, SAID_NOTHING);

let place: ReturnType<typeof scratchFolder>;
let folder: StoreFolder;
beforeEach(() => {
  place = scratchFolder();
  folder = storeFolderSchema.parse(join(place.folder, "made"));
});
afterEach(() => {
  place.done();
});

describe("a store made whole (choice 3)", () => {
  it("makes SQLite's file at this dalbo's newest, and closes it, leaving no -wal", async () => {
    await facts.make(folder, "sqlite", AUTHOR);
    expect(readdirSync(folder)).toEqual([STORE_FILES.sqlite]);
    expect((await facts.look(folder)).sqlite).toEqual({ migrations: VERSION_2 });
    expect(facts.known).toEqual(VERSION_2);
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
    const other = await lockHolder(folder);
    try {
      const started = Date.now();
      expect(await facts.holdingLock(folder, () => Promise.resolve(7), 50)).toEqual({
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

describe("a lost SQLite file filled apart (choice 9)", () => {
  it("deletes one a stopped copy left, makes it current, and puts it in place once done", async () => {
    const left = join(folder, STORE_FILES.filling);
    mkdirSync(left, { recursive: true });
    writeFileSync(join(left, STORE_FILES.sqlite), "part of a store");
    const filling = await facts.fillSqlite(folder);
    expect(filling.store.folder).toBe(left);
    expect((await facts.look(storeFolderSchema.parse(left))).sqlite).toEqual({
      migrations: VERSION_2,
    });
    await filling.done();
    expect(readdirSync(folder)).toEqual([STORE_FILES.sqlite]);
    expect((await facts.look(folder)).sqlite).toEqual({ migrations: VERSION_2 });
  });
});
