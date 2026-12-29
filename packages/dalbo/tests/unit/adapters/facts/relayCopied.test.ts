import { chmodSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { STORE_FILES, storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { relayCopiedWithin } from "#src/adapters/node/kept/relayCopied.ts";

/** The relay's folder copied beside a backup of Evolu's (slice-062b, Design 8). */

const copied = relayCopiedWithin(TEN_SECONDS);
const DATABASE = `${STORE_FILES.relay}.db`;

/** A store's folder and another, the relay's own to be in each. */
const twoFolders = () => {
  const [folder, to] = ["dalbo-relay-from-", "dalbo-relay-to-"].map((name) =>
    storeFolderSchema.parse(tempFolder(name)),
  );
  if (folder === undefined || to === undefined) throw new Error("two were made");
  return { folder, to, at: join(folder, STORE_FILES.relay), into: join(to, STORE_FILES.relay) };
};

describe("the relay's folder copied", () => {
  it("has its database as of one moment, a relay writing it, as readable as it was", async () => {
    // Arrange
    const { folder, to, at, into } = twoFolders();
    mkdirSync(at, { mode: 0o700 });
    const running = new DatabaseSync(join(at, DATABASE));
    running.exec(
      "PRAGMA journal_mode = WAL; CREATE TABLE t (id INTEGER); INSERT INTO t VALUES (1)",
    );
    running.exec("BEGIN IMMEDIATE; INSERT INTO t VALUES (2)");
    chmodSync(join(at, DATABASE), 0o600);
    writeFileSync(join(at, "beside.txt"), "b");

    // Act
    await copied(folder, to);

    // Assert
    running.close();
    const names = readdirSync(into).toSorted();
    expect(names).toStrictEqual(["beside.txt", DATABASE]);
    using copy = new DatabaseSync(join(into, DATABASE), { readOnly: true });
    expect(copy.prepare("SELECT count(*) AS n FROM t").get()).toMatchObject({ n: 1 });
    expect([into, join(into, DATABASE)].map((each) => statSync(each).mode & 0o777)).toStrictEqual([
      0o700, 0o600,
    ]);
  });

  it("is nothing where there's no relay's folder, and has no database where the relay has none", async () => {
    // Arrange
    const { folder, to, at, into } = twoFolders();

    // Act
    await copied(folder, to);
    const none = existsSync(into);
    mkdirSync(at);
    await copied(folder, to);

    // Assert
    expect(none).toBe(false);
    expect(readdirSync(into)).toStrictEqual([]);
  });
});
