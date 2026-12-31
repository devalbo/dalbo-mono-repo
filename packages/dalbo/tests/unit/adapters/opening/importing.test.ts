import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { configOf, newest } from "#tests/helpers/storeConfigs.ts";
import { factsOver } from "#src/adapters/facts.ts";
import {
  agentSchema,
  factId,
  filePathSchema,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
  jsonRootSchema,
  JSONL_FS,
} from "dalbo-facts";
import { factsGiven, UNHELD } from "#shared-test/opening.ts";
import { scratchFolder, sliceAddedFact } from "dalbo-facts/shared-test";
import { builtApart, moved } from "#src/adapters/opening/make.ts";
import type { Importing } from "#src/facts/layout/made.ts";

const AUTHOR = agentSchema.parse("cl-vk7");
const facts = factsOver(factsGiven({}));

/** A store folder of a test's own, empty. */
const storeFolder = () => storeFolderSchema.parse(scratchFolder().folder);

describe("a store built apart by facts import (slice-003a2d, Designs 3 and 5)", () => {
  it("is built in its own folder, then its stores moved into place, the folder gone", async () => {
    // Arrange
    const folder = storeFolder();

    // Act
    const importing = await facts.importing(folder, configOf("parity", null, newest));

    // Assert
    expect(importing.store.folder).toBe(join(folder, STORE_FILES.importing));

    // Arrange
    await facts.make(importing.store.folder, "sqlite", AUTHOR);
    await facts.make(importing.store.folder, "evolu", AUTHOR);

    // Act
    await importing.done();

    // Assert
    expect(readdirSync(folder).toSorted()).toStrictEqual([STORE_FILES.evolu, STORE_FILES.sqlite]);
  });

  it("moves only what was built", async () => {
    // Arrange
    const folder = storeFolder();
    const importing = await facts.importing(folder, configOf("parity", null, newest));
    await facts.make(importing.store.folder, "sqlite", AUTHOR);

    // Act
    await importing.done();

    // Assert
    expect(readdirSync(folder)).toStrictEqual([STORE_FILES.sqlite]);
  });
});

describe("a store built apart by facts import, dropped (slice-003a2d, Designs 3 and 5)", () => {
  it("is dropped, the folder left as it was, and one a stopped import left deleted first", async () => {
    // Arrange
    const folder = storeFolder();
    const left = join(folder, STORE_FILES.importing);
    mkdirSync(left);
    writeFileSync(join(left, "stale"), "");

    // Act
    const importing = await facts.importing(folder, configOf("parity", null, newest));

    // Assert
    expect(existsSync(join(left, "stale"))).toBe(false);

    // Arrange
    await facts.make(importing.store.folder, "sqlite", AUTHOR);

    // Act
    await importing.drop();

    // Assert
    expect(readdirSync(folder)).toStrictEqual([]);
  });
});

/** The root a JSON store built apart in `folder` goes to, and the config that names it. */
const json = (folder: StoreFolder) => {
  const root = jsonRootSchema.parse(join(folder, "records"));
  return { root, config: builtApart(configOf(JSONL_FS, null, newest), root) };
};

/** A slice's row kept in the JSON store being built. */
const kept = async (importing: Importing) => {
  const store = await facts.openJson(importing.store, { author: AUTHOR, ...UNHELD });
  const fact = sliceAddedFact({});
  const id = await factId(fact, AUTHOR);
  await store.keep([{ id, author: AUTHOR, fact }]);
};

/** A rename refused as across two disks. */
const across = () => Promise.reject(new Error("EXDEV: cross-device link not permitted"));

describe("a JSON store built apart by facts import (slice-012c, item 166; msg 504)", () => {
  it("is built at a root of its own there, and its store/ moved to the root's once done", async () => {
    // Arrange
    const folder = storeFolder();
    const into = json(folder);
    mkdirSync(into.root);

    // Act
    const importing = await facts.importing(folder, into.config);

    // Assert
    expect(importing.store.recordsFolder).toBe(join(folder, STORE_FILES.importing, "json"));

    // Arrange
    await kept(importing);

    // Act
    await importing.done();

    // Assert
    expect(readdirSync(into.root)).toStrictEqual(["store"]);
    expect(readdirSync(join(into.root, "store"))).toContain("slices");
    expect(existsSync(join(folder, STORE_FILES.importing))).toBe(false);
  });

  it("is dropped with nothing reaching the root", async () => {
    // Arrange
    const folder = storeFolder();
    const into = json(folder);
    mkdirSync(into.root);
    const importing = await facts.importing(folder, into.config);
    await kept(importing);

    // Act
    await importing.drop();

    // Assert
    expect(readdirSync(into.root)).toStrictEqual([]);
  });
});

describe("what's built apart, moved into place (slice-012c, item 166; msg 504)", () => {
  it("is copied, then deleted, where it can't be renamed, as across two disks", async () => {
    // Arrange
    const folder = storeFolder();
    const from = filePathSchema.parse(join(folder, "from"));
    mkdirSync(join(from, "inner"), { recursive: true });
    writeFileSync(join(from, "inner", "a.log.jsonl"), "{}\n");

    // Act
    await moved(from, filePathSchema.parse(join(folder, "to")), across);

    // Assert
    expect([existsSync(from), readdirSync(join(folder, "to", "inner"))]).toStrictEqual([
      false,
      ["a.log.jsonl"],
    ]);
  });
});
