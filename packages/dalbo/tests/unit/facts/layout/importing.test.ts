import { JUST_BUILT } from "../../../../src/commands/store/judged.ts";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { factsOver } from "../../../../src/adapters/facts.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import {
  type StoreFolder,
  STORE_FILES,
  storeFolderSchema,
} from "../../../../src/facts/storeWhere.ts";
import { factsGiven } from "../../../helpers/storeFiles.ts";
import { scratchFolder } from "../../../helpers/folders.ts";
import { jsonRootSchema } from "../../../../src/facts/json/jsonFiles.ts";
import { migrationSchema } from "../../../../src/facts/layout/config.ts";
import { type Importing, moved } from "../../../../src/facts/layout/make.ts";
import { factId } from "../../../../src/facts/factId.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";

const AUTHOR = agentSchema.parse("cl-vk7");
const facts = factsOver(factsGiven());

let place: ReturnType<typeof scratchFolder>;
let folder: StoreFolder;
beforeEach(() => {
  place = scratchFolder();
  folder = storeFolderSchema.parse(place.folder);
});

describe("a store built apart by facts import (slice-003a2d, Designs 3 and 5)", () => {
  it("is built in its own folder, then its stores moved into place, the folder gone", async () => {
    const importing = await facts.importing(folder, null);
    expect(importing.store.folder).toBe(join(folder, STORE_FILES.importing));
    await facts.make(importing.store.folder, "sqlite", AUTHOR);
    await facts.make(importing.store.folder, "evolu", AUTHOR);
    await importing.done();
    expect(readdirSync(folder).toSorted()).toEqual([STORE_FILES.evolu, STORE_FILES.sqlite]);
  });

  it("moves only what was built", async () => {
    const importing = await facts.importing(folder, null);
    await facts.make(importing.store.folder, "sqlite", AUTHOR);
    await importing.done();
    expect(readdirSync(folder)).toEqual([STORE_FILES.sqlite]);
  });

  it("is dropped, the folder left as it was, and one a stopped import left deleted first", async () => {
    const left = join(folder, STORE_FILES.importing);
    mkdirSync(left);
    writeFileSync(join(left, "stale"), "");
    const importing = await facts.importing(folder, null);
    expect(existsSync(join(left, "stale"))).toBe(false);
    await facts.make(importing.store.folder, "sqlite", AUTHOR);
    await importing.drop();
    expect(readdirSync(folder)).toEqual([]);
  });
});

/** Where a JSON store built apart goes, at the newest version this dalbo knows. */
const json = () => ({
  root: jsonRootSchema.parse(join(place.folder, "records")),
  version: facts.known.at(-1) ?? migrationSchema.parse({ name: "none", hash: "none" }),
});

/** A slice's row kept in the JSON store being built. */
const kept = async (importing: Importing) => {
  const store = await facts.openJson(importing.store, {
    author: AUTHOR,
    held: null,
    stillCurrent: JUST_BUILT,
  });
  const fact = sliceAddedFact();
  await store.keep([{ id: await factId(fact, AUTHOR), author: AUTHOR, fact }]);
};

/** A rename refused as across two disks. */
const across = () => Promise.reject(new Error("EXDEV: cross-device link not permitted"));

describe("a JSON store built apart by facts import (slice-012c, item 166; msg 504)", () => {
  it("is built at a root of its own there, and its store/ moved to the root's once done", async () => {
    const into = json();
    mkdirSync(into.root);
    const importing = await facts.importing(folder, into);
    expect(importing.store.jsonRoot).toBe(join(folder, STORE_FILES.importing, "json"));
    await kept(importing);
    await importing.done();
    expect(readdirSync(into.root)).toEqual(["store"]);
    expect(readdirSync(join(into.root, "store"))).toContain("slices");
    expect(existsSync(join(folder, STORE_FILES.importing))).toBe(false);
  });

  it("is dropped with nothing reaching the root", async () => {
    const into = json();
    mkdirSync(into.root);
    const importing = await facts.importing(folder, into);
    await kept(importing);
    await importing.drop();
    expect(readdirSync(into.root)).toEqual([]);
  });

  it("is copied, then deleted, where it can't be renamed, as across two disks", async () => {
    const from = join(place.folder, "from");
    mkdirSync(join(from, "inner"), { recursive: true });
    writeFileSync(join(from, "inner", "a.log.jsonl"), "{}\n");
    await moved(from, join(place.folder, "to"), across);
    expect([existsSync(from), readdirSync(join(place.folder, "to", "inner"))]).toEqual([
      false,
      ["a.log.jsonl"],
    ]);
  });
});
