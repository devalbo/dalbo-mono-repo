import { chmodSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  heldStoreSchema,
  STORE_FILES,
  type StoreFolder,
  storeFolderSchema,
  timestampSchema,
} from "dalbo-facts";
import { scratchFolder } from "dalbo-facts/shared-test";
import { DALBO_SQLITE, knownMigrations } from "dalbo-store-sqlite";
import { describe, expect, it } from "vitest";
import { migrateFileFor } from "#src/adapters/node/migrating/migrateFile.ts";
import { MIGRATE_KEPT_FILE } from "#src/facts/migrating/migrateKept.contract.ts";
import type { KeptRun, MigrateLeft } from "#src/facts/migrating/migrateKept.ts";
import { OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";

/** What a run of `facts migrate` brings every store to, kept in one file while it's done (slice-062h, Design 3), by real files. */

const { sqlite: SQLITE, evolu: EVOLU } = heldStoreSchema.enum;
const KNOWN = knownMigrations(DALBO_SQLITE.migrations);
const FILE = migrateFileFor(KNOWN);
const newest = () => {
  const last = KNOWN.at(-1);
  if (last === undefined) throw new Error("this dalbo has no migration");
  return last.name;
};
const KEPT: KeptRun = {
  ...REWRITER,
  at: timestampSchema.parse("2026-12-29T17:20:00.000Z"),
  to: [
    { store: SQLITE, version: newest() },
    { store: EVOLU, version: newest() },
  ],
  lost: [],
  rows: OLD_MESSAGES.map((row) => ({ row, in: [SQLITE] })),
};

const fileIn = (folder: StoreFolder) => join(folder, MIGRATE_KEPT_FILE);
const whyOfLeft = (left: MigrateLeft) => (left.is === "unusable" ? left.why : null);
/** A folder with its config, which nobody else may read, and what's kept in it. */
const keptFolder = async (): Promise<StoreFolder> => {
  const folder = storeFolderSchema.parse(scratchFolder().folder);
  writeFileSync(join(folder, STORE_FILES.config), "{}");
  chmodSync(join(folder, STORE_FILES.config), 0o600);
  await FILE.keep(folder, KEPT);
  return folder;
};

describe("what every store is brought to, kept", () => {
  it("is read back as it was, and may be read by whoever may read the config", async () => {
    // Arrange
    const folder = await keptFolder();

    // Act
    const left = await FILE.left(folder);

    // Assert
    expect(left).toStrictEqual({ is: "left", kept: KEPT });
    expect(statSync(fileIn(folder)).mode & 0o777).toBe(0o600);
  });

  it("is kept whole over one before it, with nothing half written left", async () => {
    // Arrange
    const folder = await keptFolder();
    writeFileSync(`${fileIn(folder)}.new`, "half of one, of a run that was killed");

    // Act
    await FILE.keep(folder, { ...KEPT, rows: [], lost: [EVOLU] });

    // Assert
    const left = await FILE.left(folder);
    expect(left).toStrictEqual({ is: "left", kept: { ...KEPT, rows: [], lost: [EVOLU] } });
    expect(readdirSync(folder).toSorted((a, b) => a.localeCompare(b))).toStrictEqual([
      MIGRATE_KEPT_FILE,
      STORE_FILES.config,
    ]);
  });

  it("is none once it's taken away, and taking it away again is nothing", async () => {
    // Arrange
    const folder = await keptFolder();

    // Act
    await FILE.forget(folder);
    await FILE.forget(folder);

    // Assert
    const left = await FILE.left(folder);
    expect(left).toStrictEqual({ is: "none" });
  });
});

describe("a kept file that can't be gone by", () => {
  it.each([
    ["another format", /"format":1/u, '"format":2', "format"],
    ["a later rewrite", /"migration":"\d+_/u, '"migration":"20991231000000_', "doesn't have"],
    ["a later version", /"version":"\d+_/u, '"version":"20991231000000_', "doesn't have"],
    ["cut short", /"rows":.*$/u, '"rows":[{', "JSON"],
  ])("is said with why: %s", async (_case, part, otherwise, why) => {
    // Arrange
    const folder = await keptFolder();
    const text = readFileSync(fileIn(folder), "utf8");
    writeFileSync(fileIn(folder), text.replace(part, otherwise));

    // Act
    const left = await FILE.left(folder);

    // Assert
    expect(left).toMatchObject({ is: "unusable", file: fileIn(folder) });
    expect(whyOfLeft(left)).toContain(why);
  });
});
