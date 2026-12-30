import { chmodSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { open } from "node:fs/promises";
import { join } from "node:path";
import { databaseStoreSchema, type FileText, fileTextSchema, type StoreFolder } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { RewriteLeft } from "#src/facts/migrating/rewriteKept.ts";
import { REWRITE_KEPT_FILES } from "#src/adapters/node/migrating/rewriteFiles.ts";
import { OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { MAKING } from "#tests/helpers/sqlite/kept.ts";
import { olderHolding } from "./stoppedRun.ts";

/** What a rewrite comes of, kept in the store's folder while it's done (slice-062b, Design 6), by real files. */

const { sqlite: SQLITE, evolu: EVOLU } = databaseStoreSchema.enum;
const { rewriteFiles: FILES } = MAKING;
const KEPT = { ...REWRITER, rows: OLD_MESSAGES };

const fileIn = (folder: StoreFolder) => join(folder, REWRITE_KEPT_FILES.sqlite);
/** Why it can't be gone by; null where it can. */
const whyOfLeft = (left: RewriteLeft) => (left.is === "unusable" ? left.why : null);

/** A store with a file kept. */
const keptFolder = async (): Promise<StoreFolder> => {
  const folder = olderHolding(OLD_MESSAGES);
  await FILES.keep(folder, SQLITE, KEPT);
  return folder;
};

/** The same, a part of the file written otherwise. */
const spoiltFolder = async (part: RegExp, otherwise: FileText): Promise<StoreFolder> => {
  const folder = await keptFolder();
  const text = readFileSync(fileIn(folder), "utf8");
  writeFileSync(fileIn(folder), text.replace(part, otherwise));
  return folder;
};

describe("what a rewrite comes of, kept", () => {
  it("is read back as it was, who ran it and which migration with it", async () => {
    // Arrange
    const folder = await keptFolder();

    // Act
    const left = await FILES.left(folder, SQLITE);

    // Assert
    expect(left).toStrictEqual({ is: "left", kept: KEPT });
  });

  it("may be read by whoever may read the store, and leaves nothing half written", async () => {
    // Arrange
    const folder = olderHolding(OLD_MESSAGES);
    chmodSync(join(folder, "dalbo-db.sqlite"), 0o600);
    writeFileSync(`${fileIn(folder)}.new`, "half of one, of a run that was killed");

    // Act
    await FILES.keep(folder, SQLITE, KEPT);

    // Assert
    expect(statSync(fileIn(folder)).mode & 0o777).toBe(0o600);
    expect(readdirSync(folder).filter((name) => name.endsWith(".new"))).toStrictEqual([]);
  });
});

describe("a rewrite kept in place of one kept before", () => {
  it("is put there whole: whoever was reading the one before goes on reading that", async () => {
    // Arrange
    const folder = await keptFolder();
    const before = readFileSync(fileIn(folder), "utf8");
    await using reading = await open(fileIn(folder));

    // Act
    await FILES.keep(folder, SQLITE, { ...KEPT, rows: OLD_MESSAGES.slice(1) });

    // Assert
    const read = await reading.readFile("utf8");
    expect(read).toBe(before);
    expect(readFileSync(fileIn(folder), "utf8")).not.toBe(before);
  });
});

describe("what's found of one kept", () => {
  it("isn't another store's, and is none once it's taken away", async () => {
    // Arrange
    const folder = await keptFolder();

    // Act
    const evolu = await FILES.left(folder, EVOLU);
    await FILES.forget(folder, SQLITE);

    // Assert
    const left = await FILES.left(folder, SQLITE);
    expect([evolu, left]).toStrictEqual([{ is: "none" }, { is: "none" }]);
    expect(existsSync(fileIn(folder))).toBe(false);
  });

  it.each([
    ["another format", /"format":1/u, '"format":2', "format"],
    ["another store", /"store":"sqlite"/u, '"store":"evolu"', "it's for evolu, and its name says"],
    ["a later migration", /"migration":"\d+_/u, '"migration":"20991231000000_', "doesn't have"],
    ["no rows", /"rows":.*$/u, '"rows":[]}', "rows"],
    ["cut short", /"rows":.*$/u, '"rows":[{', "JSON"],
  ])("can't be gone by, with why: %s", async (_case, part, otherwise, why) => {
    // Arrange
    const folder = await spoiltFolder(part, fileTextSchema.parse(otherwise));

    // Act
    const left = await FILES.left(folder, SQLITE);

    // Assert
    expect(left).toMatchObject({ is: "unusable", file: fileIn(folder) });
    expect(whyOfLeft(left)).toContain(why);
  });
});
