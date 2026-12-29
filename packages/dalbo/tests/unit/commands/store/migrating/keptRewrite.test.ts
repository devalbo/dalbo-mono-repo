import { filePathSchema } from "dalbo-facts";
import { shownWords } from "dalbo-brands";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import type { RewriteLeft } from "#src/facts/migrating/rewriteKept.ts";
import { OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import type { FakeOptions } from "#tests/helpers/fakeContext.ts";
import { listOf } from "#tests/helpers/storeConfigs.ts";
import { migrated, pairWith, seenWith, SQLITE_OLDER } from "./storesBehind.ts";

/** `facts migrate` where a run that stopped kept what its rewrite comes of (slice-062b, Design 6). */

const LEFT: RewriteLeft = { is: "left", kept: { ...REWRITER, rows: OLD_MESSAGES } };
const STOPPED: FakeOptions = { store: "sqlite", rewriteLeft: LEFT };
const TAKEN_AWAY = "took away what a stopped run kept of sqlite";

describe("facts migrate, a stopped run's rewrite kept", () => {
  it("finishes it as the stopped run's, and takes it away once the config is written", async () => {
    // Act
    const { fake, code } = await migrated(SQLITE_OLDER, STOPPED);

    // Assert
    expect(code).toBe(0);
    expect(fake.layout.migrated).toStrictEqual([
      "backed up sqlite",
      `brought up sqlite, what ${REWRITER.runner}'s stopped run kept with it`,
      TAKEN_AWAY,
    ]);
    expect(fake.layout.written).toStrictEqual([pairWith([])]);
  });

  it("asks for no backup where the file is past its config: what was kept has every old row", async () => {
    // Arrange
    const past = { ...SQLITE_OLDER, list: listOf(VERSION_1) };

    // Act
    const { fake, code } = await migrated(past, STOPPED);

    // Assert
    expect(code).toBe(0);
    expect(fake.layout.migrated).toContain(TAKEN_AWAY);
  });

  it("only takes it away where the store is current: all of it was done", async () => {
    // Act
    const { fake, code, words } = await migrated(seenWith([]), STOPPED);

    // Assert
    expect([code, words]).toStrictEqual([0, "dalbo: sqlite: already current"]);
    expect(fake.layout.migrated).toStrictEqual([TAKEN_AWAY]);
  });

  it("keeps it where the config can't be written: the next run needs it", async () => {
    // Act
    const { fake, code } = await migrated(SQLITE_OLDER, {
      ...STOPPED,
      migrateFails: "writeConfig",
    });

    // Assert
    expect(code).toBe(2);
    expect(fake.layout.migrated).not.toContain(TAKEN_AWAY);
  });
});

describe("facts migrate, what a stopped run kept spoilt", () => {
  it.each([
    { where: "is behind", store: SQLITE_OLDER },
    { where: "is current", store: seenWith([]) },
  ])("is refused by its path, nothing changed, where the store $where", async ({ store }) => {
    // Arrange
    const file = filePathSchema.parse("/store/dalbo-store-rewriting-sqlite.json");
    const rewriteLeft: RewriteLeft = { is: "unusable", file, why: shownWords("cut short") };

    // Act
    const { fake, code, words } = await migrated(store, { store: "sqlite", rewriteLeft });

    // Assert
    expect([code, fake.layout.migrated]).toStrictEqual([2, []]);
    expect(words).toBe(
      `dalbo: MIGRATE_FAILED: what a stopped migrate left: ${file} can't be used: cut short\n  nothing was changed: it may hold rows that are nowhere else, so keep it, and finish with the dalbo that wrote it`,
    );
  });
});
