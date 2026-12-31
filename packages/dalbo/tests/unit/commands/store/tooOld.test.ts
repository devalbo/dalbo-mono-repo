import { describe, expect, it } from "vitest";
import { JSONL_FS } from "dalbo-facts";
import { VERSION_1, VERSION_4 } from "dalbo-store-sqlite/shared-test";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { cli } from "#tests/helpers/cli.ts";
import { fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { migrating } from "#tests/helpers/fakeFolder/migrateRuns.ts";
import { FAKE_REPO } from "#tests/helpers/fakeLayout.ts";
import { configOf, type FolderSeen, listOf, newest } from "#tests/helpers/storeConfigs.ts";

/** A store from before 2026-12-14, met by a dalbo that can't bring one up (slice-062h, Design 7). */

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";
const REFUSED = [
  `dalbo: STORE_TOO_OLD: the store at ${FOLDER} was last written by a dalbo from before 2026-12-14, and this one can't bring it up`,
  "  nothing was changed: dalbo at commit fb5da3f1d1239750d10ac333ed9410150c78fbe6 can, and then this one goes on from there",
  '  how, step by step: docs/guide/stores.md, "A store from before 2026-12-14"',
].join("\n");

const NOW = VERSION_4.at(-1);

/** The trio at version 1, its config's word for all three, and SQLite's own list the same. */
const trioThen: FolderSeen = {
  config: readConfig(JSON.stringify(configOf("trio", FAKE_REPO, newest))),
  sqlite: "there",
  evolu: "there",
  [JSONL_FS]: "there",
  list: listOf(VERSION_1),
};

/** The pair, SQLite brought up already and Evolu not. */
const halfUp = configOf("parity", FAKE_REPO, newest).stores.map((entry) =>
  entry.type === "sqlite" && NOW !== undefined ? { ...entry, version: NOW } : entry,
);

/** This dalbo's own fake, on a folder as it's seen. */
const on = (seen: FolderSeen) =>
  fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: "cl-rv1",
    known: VERSION_4,
    seen,
  });

describe("a store from before 2026-12-14, to any command", () => {
  it("is refused with the way on, and nothing is changed", async () => {
    // Arrange
    const fake = on(trioThen);

    // Act
    const { code, printed } = await cli(fake, "slices");

    // Assert
    expect([code, printed.join("\n")]).toStrictEqual([2, REFUSED]);
    expect([fake.layout.migrated, fake.layout.written]).toStrictEqual([[], []]);
  });

  it("is that, and not a lost store, where an older dalbo stopped as it moved one", async () => {
    // Arrange
    const config = readConfig(
      JSON.stringify({ ...configOf("parity", FAKE_REPO, newest), stores: halfUp }),
    );
    const fake = on({ ...trioThen, config, evolu: "absent", [JSONL_FS]: "absent" });

    // Act
    const { code, printed } = await cli(fake, "facts", "copy");

    // Assert
    expect([code, printed.join("\n")]).toStrictEqual([2, REFUSED]);
  });
});

describe("a store from before 2026-12-14, to facts migrate", () => {
  it.each(["sqlite", "evolu", JSONL_FS] as const)(
    "%s: refused the same, nothing backed up or written",
    async (store) => {
      // Arrange
      const fake = on(trioThen);

      // Act
      const { code, words } = await migrating(fake, store);

      // Assert
      expect([code, words]).toStrictEqual([2, REFUSED]);
      expect([fake.layout.migrated, fake.layout.written]).toStrictEqual([[], []]);
    },
  );

  it("is known by SQLite's own list, where an old file was put back under a newer config", async () => {
    // Arrange
    const config = readConfig(JSON.stringify(configOf("sqlite", FAKE_REPO, NOW)));
    const fake = on({ ...trioThen, config, evolu: "absent", [JSONL_FS]: "absent" });

    // Act
    const { code, words } = await migrating(fake, "sqlite");

    // Assert
    expect([code, words]).toStrictEqual([2, REFUSED]);
    expect([fake.layout.migrated, fake.layout.written]).toStrictEqual([[], []]);
  });
});
