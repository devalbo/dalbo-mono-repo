import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  type FilePath,
  filePathSchema,
  lockFileOf,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import { scratchFolder } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { nodeContext } from "#src/adapters/node.ts";
import { killedReportSchema } from "#src/recording/trouble/killed/killed.contract.ts";
import { timeOf } from "#src/recording/row.ts";
import { holderWith } from "#tests/unit/recording/trouble/killed/left.ts";

/** The log of killed commands, by the context a real command has (slice-062g, Design 10). */

/** More than any computer numbers its processes to, so it's nobody's. */
const GONE = 2_000_000_000;

/** A store's folder whose last holder is gone, just now. */
const leftBehind = (): StoreFolder => {
  const folder = storeFolderSchema.parse(scratchFolder().folder);
  const holder = holderWith({ process: GONE, since: timeOf(Date.now()) });
  writeFileSync(join(folder, `${lockFileOf("folder")}.holder.json`), JSON.stringify(holder));
  return folder;
};
const troubleOf = (folder: StoreFolder): FilePath => filePathSchema.parse(join(folder, "trouble"));

describe("a real command that has the lock a killed one left", () => {
  it("logs it, and who it is itself", async () => {
    // Arrange
    const folder = leftBehind();
    const { facts } = nodeContext({
      HOME: folder,
      DALBO_CLANKER: "cl-b",
      TEST_DALBO_STORE_DIR: folder,
      TEST_DALBO_TROUBLE_MS: "60000",
    });

    // Act
    await facts.holdingLock(folder, () => Promise.resolve());

    // Assert
    const files = readdirSync(troubleOf(folder));
    const reports = files.map((file) => readFileSync(join(troubleOf(folder), file), "utf8"));
    expect(reports.map((text) => killedReportSchema.parse(JSON.parse(text)))).toMatchObject([
      { process: GONE, found: { process: process.pid, clanker: "cl-b", command: "dalbo" } },
    ]);
  });

  it("logs nothing with a test's store that gives no limit", async () => {
    // Arrange
    const folder = leftBehind();
    const { facts } = nodeContext({ HOME: folder, TEST_DALBO_STORE_DIR: folder });

    // Act
    await facts.holdingLock(folder, () => Promise.resolve());

    // Assert
    expect(existsSync(troubleOf(folder))).toBe(false);
  });
});
