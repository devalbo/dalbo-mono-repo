import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { factsOver } from "../../../../src/adapters/facts.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import {
  type StoreFolder,
  STORE_FILES,
  storeFolderSchema,
} from "../../../../src/facts/storeWhere.ts";
import { SAID_NOTHING, scratchFolder } from "../../../helpers/storeFiles.ts";

const AUTHOR = agentSchema.parse("cl-vk7");
const facts = factsOver({ once: () => null }, SAID_NOTHING);

let place: ReturnType<typeof scratchFolder>;
let folder: StoreFolder;
beforeEach(() => {
  place = scratchFolder();
  folder = storeFolderSchema.parse(place.folder);
});
afterEach(() => {
  place.done();
});

describe("a store built apart by facts import (slice-003a2d, Designs 3 and 5)", () => {
  it("is built in its own folder, then its stores moved into place, the folder gone", async () => {
    const importing = await facts.importing(folder);
    expect(importing.store.folder).toBe(join(folder, STORE_FILES.importing));
    await facts.make(importing.store.folder, "sqlite", AUTHOR);
    await facts.make(importing.store.folder, "evolu", AUTHOR);
    await importing.done();
    expect(readdirSync(folder).toSorted()).toEqual([STORE_FILES.evolu, STORE_FILES.sqlite]);
  });

  it("moves only what was built", async () => {
    const importing = await facts.importing(folder);
    await facts.make(importing.store.folder, "sqlite", AUTHOR);
    await importing.done();
    expect(readdirSync(folder)).toEqual([STORE_FILES.sqlite]);
  });

  it("is dropped, the folder left as it was, and one a stopped import left deleted first", async () => {
    const left = join(folder, STORE_FILES.importing);
    mkdirSync(left);
    writeFileSync(join(left, "stale"), "");
    const importing = await facts.importing(folder);
    expect(existsSync(join(left, "stale"))).toBe(false);
    await facts.make(importing.store.folder, "sqlite", AUTHOR);
    await importing.drop();
    expect(readdirSync(folder)).toEqual([]);
  });
});
