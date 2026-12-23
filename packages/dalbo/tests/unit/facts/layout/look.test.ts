import { NODE_TIMING } from "../../../helpers/locks/timed.ts";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { lookAt } from "../../../../src/facts/layout/look.ts";
import {
  type StoreFolder,
  JSON_STORE_FILES,
  JSONL_FS,
  STORE_FILES,
  storeFolderSchema,
} from "../../../../src/facts/storeWhere.ts";
import { configOf, VERSION_1 } from "../../../helpers/storeConfigs.ts";
import { scratchFolder, snapshot } from "../../../helpers/folders.ts";
import { sqliteIn, storeWithList } from "../../../helpers/sqlite/sqliteFiles.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";

let place: ReturnType<typeof scratchFolder>;
let folder: StoreFolder;
beforeEach(() => {
  place = scratchFolder();
  folder = storeFolderSchema.parse(place.folder);
});

const at = (name: string): string => join(place.folder, name);

describe("a store folder, looked at (Design 1)", () => {
  it("is nothing in an empty folder, or one with only the relay and the lock", async () => {
    expect(await lookAt(folder, TEN_SECONDS, NODE_TIMING)).toEqual({
      config: { is: "none" },
      sqlite: "absent",
      evolu: "absent",
      [JSONL_FS]: "absent",
    });
    mkdirSync(at(STORE_FILES.relay));
    writeFileSync(at(STORE_FILES.lock), "");
    expect(await lookAt(folder, TEN_SECONDS, NODE_TIMING)).toEqual({
      config: { is: "none" },
      sqlite: "absent",
      evolu: "absent",
      [JSONL_FS]: "absent",
    });
  });

  it("reads the config, SQLite's own list and Evolu's folder, changing nothing", async () => {
    writeFileSync(at(STORE_FILES.config), JSON.stringify(configOf("parity")));
    storeWithList(sqliteIn(place.folder), VERSION_1.slice(0, 3));
    mkdirSync(at(STORE_FILES.evolu));
    const before = snapshot(place.folder);
    expect(await lookAt(folder, TEN_SECONDS, NODE_TIMING)).toEqual({
      config: { is: "read", config: configOf("parity"), repoId: "a5e9d7879587" },
      sqlite: { migrations: VERSION_1.slice(0, 3) },
      evolu: "there",
      [JSONL_FS]: "absent",
    });
    expect(snapshot(place.folder)).toEqual(before);
  });

  it("says SQLite's words for a file it can't read, and a config that's a mistake", async () => {
    writeFileSync(at(STORE_FILES.config), "{");
    writeFileSync(sqliteIn(place.folder), "x".repeat(200));
    expect(await lookAt(folder, TEN_SECONDS, NODE_TIMING)).toEqual({
      config: { is: "invalid", lines: ["the file: isn't JSON"], repoId: null },
      sqlite: { unreadable: "file is not a database" },
      evolu: "absent",
      [JSONL_FS]: "absent",
    });
  });

  it("throws what isn't a config's absence, as a folder where the config should be", async () => {
    mkdirSync(at(STORE_FILES.config));
    await expect(lookAt(folder, TEN_SECONDS, NODE_TIMING)).rejects.toThrow(/EISDIR/u);
  });
});

describe("the JSON store's folder, looked at (slice-003a3, part 4)", () => {
  it("looks for the JSON store's store/ at the root its entry names (slice-003a3, part 4)", async () => {
    const root = at("records");
    const config = configOf("trio");
    const trio = {
      ...config,
      stores: config.stores.map((entry) =>
        entry.type === JSONL_FS ? { ...entry, config: { root } } : entry,
      ),
    };
    writeFileSync(at(STORE_FILES.config), JSON.stringify(trio));
    expect((await lookAt(folder, TEN_SECONDS, NODE_TIMING))[JSONL_FS]).toBe("absent");
    mkdirSync(join(root, JSON_STORE_FILES.store), { recursive: true });
    expect((await lookAt(folder, TEN_SECONDS, NODE_TIMING))[JSONL_FS]).toBe("there");
  });
});
