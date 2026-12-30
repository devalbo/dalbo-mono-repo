import { shownWords } from "dalbo-brands";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { ownFolderSchema } from "#src/workspace/shipped/ownFolders.ts";
import { describe, expect, it } from "vitest";
import type { Landed } from "#src/adapters/ports.ts";
import { type FilePath, JSONL_FS } from "dalbo-facts";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import type { z } from "zod";
import type { cliWordSchema } from "#src/cli/words.ts";
import { cli } from "#tests/helpers/cli.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO, NOTHING, SET_UP } from "#tests/helpers/fakeLayout.ts";
import { configOf, newest } from "#tests/helpers/storeConfigs.ts";

/** V36: an unreleased dalbo and the shared store, known by its folder (Design 4). */

const SHARED = "/home/me/.local/share/dalbo/0123456789ab";
const pairSqliteOlder = (): StoreConfig => {
  const config = configOf("parity", FAKE_REPO, newest);
  return {
    ...config,
    stores: config.stores.map((entry) =>
      entry.type === "sqlite"
        ? { ...entry, version: VERSION_1.slice(3, 4).at(0) ?? entry.version }
        : entry,
    ),
  };
};
const OLDER: StoreSeen = {
  config: readConfig(JSON.stringify(pairSqliteOlder())),
  sqlite: "there",
  evolu: "there",
  [JSONL_FS]: "absent",
};
const BY_COMMIT: Landed = { is: "not-landed", why: "commit" };
const BY_CHANGES: Landed = {
  is: "not-landed",
  why: "changes",
  folder: ownFolderSchema.parse("packages/facts"),
};

/** `args` run on `seen`, dalbo landed as `landed` says: what it printed, and which folders git was asked of. */
const ranWith = async (
  seen: StoreSeen,
  landed: Landed | "fails",
  args: readonly z.input<typeof cliWordSchema>[],
  more: FakeOptions,
) => {
  const landedAsked: FilePath[] = [];
  const fake = fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: "cl-vk7",
    seen,
    store: args[0] === "facts" ? "sqlite" : undefined,
    code: { landed, landedAsked },
    ...more,
  });
  const done = await cli(fake, ...args);
  return { words: done.printed.join("\n"), landedAsked, migrated: fake.layout.migrated };
};
const ran = (...given: readonly [StoreSeen, Landed | "fails", Parameters<typeof ranWith>[2]]) =>
  ranWith(...given, {});
const MIGRATE = ["facts", "migrate"];
const UP = shownWords("brought up sqlite");

describe("an unreleased dalbo never migrates the shared store (V36)", () => {
  it("refuses facts migrate DALBO_UNRELEASED, by its commit or by its changes, asking of dalbo's own folder", async () => {
    // Act
    const byCommit = await ran(OLDER, BY_COMMIT, MIGRATE);

    // Assert
    expect(byCommit.words).toBe(
      "dalbo: DALBO_UNRELEASED: this dalbo isn't released: its commit didn't land on main\n  run main's dalbo on the shared store, or set DALBO_STORE_DIR for a store of your own",
    );
    expect([byCommit.landedAsked, byCommit.migrated]).toStrictEqual([["/repo/packages/dalbo"], []]);

    // Act, Assert
    const outcome = await ran(OLDER, BY_CHANGES, MIGRATE);
    expect(outcome.words).toMatch(
      /^dalbo: DALBO_UNRELEASED: this dalbo isn't released: it has changes not committed in packages\/facts$/mu,
    );
    const unsure = await ran(OLDER, "fails", MIGRATE);
    expect(unsure.words).toMatch(
      /^dalbo: DALBO_UNRELEASED: this dalbo isn't released: git couldn't say whether it is: spawn git ENOENT$/mu,
    );
  });

  it("gives any command's STORE_OLDER its second words, which don't name facts migrate", async () => {
    // Act
    const { words } = await ran(OLDER, BY_COMMIT, ["slices"]);

    // Assert
    expect(words).toBe(
      `dalbo: STORE_OLDER: the store at ${SHARED} was made by an older dalbo than this one, which isn't released: its commit didn't land on main\n  run main's dalbo on it, or set DALBO_STORE_DIR for a store of your own`,
    );
  });
});

describe("the shared store, known by its folder (V36)", () => {
  it("knows the shared store by its folder: DALBO_STORE_DIR naming it with a / at its end, through .., or by a link", async () => {
    // Act, Assert
    for (const more of [
      { storeDir: "/home/me/.local/share/dalbo/" },
      { storeDir: "/home/me/.local/share/../share/dalbo" },
      { storeDir: "/elsewhere", links: { "/elsewhere": "/home/me/.local/share/dalbo" } },
    ]) {
      const outcome = await ranWith(OLDER, BY_COMMIT, MIGRATE, more);
      expect(outcome.words).toMatch(/^dalbo: DALBO_UNRELEASED: /u);
    }
  });
});

describe("a released dalbo, another folder, and a store that isn't older (V36)", () => {
  it("migrates another folder, and gives its STORE_OLDER the first words, git not asked", async () => {
    // Act
    const other = await ranWith(OLDER, BY_COMMIT, MIGRATE, { storeDir: "/elsewhere" });

    // Assert
    expect([other.migrated.includes(UP), other.landedAsked]).toStrictEqual([true, []]);

    // Act
    const read = await ranWith(OLDER, BY_COMMIT, ["slices"], { storeDir: "/elsewhere" });

    // Assert
    expect(read.words).toMatch(
      /^dalbo: STORE_OLDER: the store at \/elsewhere\/0123456789ab was made by an older dalbo: /u,
    );

    // Act
    const test = await ranWith(OLDER, BY_COMMIT, MIGRATE, { testStoreDir: SHARED });

    // Assert
    expect([test.migrated.includes(UP), test.landedAsked]).toStrictEqual([true, []]);
  });

  it("migrates the shared store released, and not from a source in no checkout (slice-045b)", async () => {
    // Act, Assert
    const outcome = await ran(OLDER, { is: "landed" }, MIGRATE);
    expect(outcome.migrated).toContain(UP);

    // Act
    const nowhere = await ran(OLDER, { is: "not-a-checkout" }, MIGRATE);

    // Assert
    expect([nowhere.words, nowhere.migrated]).toStrictEqual([
      expect.stringContaining("isn't released: it's in no checkout, so nothing says what it is\n"),
      [],
    ]);
  });
});

describe("the shared store, current or not there (V36)", () => {
  it("opens a current shared store, and refuses one not set up STORE_NOT_SET_UP, as any dalbo, git not asked", async () => {
    // Act
    const current = await ran(SET_UP, BY_COMMIT, ["slices"]);

    // Assert
    expect([current.words, current.landedAsked]).toStrictEqual(["dalbo: no slices", []]);

    // Act
    const none = await ran(NOTHING, BY_COMMIT, ["slices"]);

    // Assert
    expect([none.words, none.landedAsked]).toStrictEqual([
      expect.stringMatching(/^dalbo: STORE_NOT_SET_UP: /u),
      [],
    ]);
  });
});
