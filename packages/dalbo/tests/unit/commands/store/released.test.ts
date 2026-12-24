import { ownFolderSchema } from "#src/workspace/shipped/ownFolders.ts";
import { describe, expect, it } from "vitest";
import type { Landed } from "../../../../src/adapters/ports.ts";
import { type FilePath, JSONL_FS } from "dalbo-facts";
import type { StoreConfig } from "../../../../src/facts/layout/config.ts";
import { readConfig } from "../../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../../src/facts/layout/version.ts";
import { shownWords } from "dalbo-brands";
import type { z } from "zod";
import { buildSchema, type RunningDalbo } from "#src/workspace/shipped/build.contract.ts";
import type { cliWordSchema } from "#src/cli/words.ts";
import { cli } from "../../../helpers/cli.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "../../../helpers/fakeContext.ts";
import { FAKE_REPO, NOTHING, SET_UP } from "../../../helpers/fakeLayout.ts";
import { configOf, VERSION_1 } from "../../../helpers/storeConfigs.ts";

/** V36: an unreleased dalbo and the shared store, known by its folder (Design 4). */

const SHARED = "/home/me/.local/share/dalbo/0123456789ab";
const pairSqliteOlder = (): StoreConfig => {
  const config = configOf("parity", FAKE_REPO);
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
  sqlite: { migrations: VERSION_1.slice(0, 4) },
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
const ran = async (
  seen: StoreSeen,
  landed: Landed | "fails",
  args: readonly z.input<typeof cliWordSchema>[],
  more: FakeOptions = {},
) => {
  const landedAsked: FilePath[] = [];
  const fake = fakeContext({
    files: workspaceFiles(),
    author: "cl-vk7",
    seen,
    store: args[0] === "facts" ? "sqlite" : undefined,
    code: { landed, landedAsked },
    ...more,
  });
  const done = await cli(fake, ...args);
  return { words: done.printed.join("\n"), landedAsked, migrated: fake.layout.migrated };
};
const MIGRATE = ["facts", "migrate"];

describe("an unreleased dalbo never migrates the shared store (V36)", () => {
  it("refuses facts migrate DALBO_UNRELEASED, by its commit or by its changes, asking of dalbo's own folder", async () => {
    const byCommit = await ran(OLDER, BY_COMMIT, MIGRATE);
    expect(byCommit.words).toBe(
      "dalbo: DALBO_UNRELEASED: this dalbo isn't released: its commit didn't land on main\n  run main's dalbo on the shared store, or set DALBO_STORE_DIR for a store of your own",
    );
    expect([byCommit.landedAsked, byCommit.migrated]).toEqual([["/repo/packages/dalbo"], []]);
    expect((await ran(OLDER, BY_CHANGES, MIGRATE)).words).toMatch(
      /^dalbo: DALBO_UNRELEASED: this dalbo isn't released: it has changes not committed in packages\/facts$/mu,
    );
    expect((await ran(OLDER, "fails", MIGRATE)).words).toMatch(
      /^dalbo: DALBO_UNRELEASED: this dalbo isn't released: git couldn't say whether it is: spawn git ENOENT$/mu,
    );
  });

  it("gives any command's STORE_OLDER its second words, which don't name facts migrate", async () => {
    const { words } = await ran(OLDER, BY_COMMIT, ["slices"]);
    expect(words).toBe(
      `dalbo: STORE_OLDER: the store at ${SHARED} was made by an older dalbo than this one, which isn't released: its commit didn't land on main\n  run main's dalbo on it, or set DALBO_STORE_DIR for a store of your own`,
    );
  });

  it("knows the shared store by its folder: DALBO_STORE_DIR naming it with a / at its end, through .., or by a link", async () => {
    for (const more of [
      { storeDir: "/home/me/.local/share/dalbo/" },
      { storeDir: "/home/me/.local/share/../share/dalbo" },
      { storeDir: "/elsewhere", links: { "/elsewhere": "/home/me/.local/share/dalbo" } },
    ]) {
      expect((await ran(OLDER, BY_COMMIT, MIGRATE, more)).words).toMatch(
        /^dalbo: DALBO_UNRELEASED: /u,
      );
    }
  });
});

describe("a released dalbo, another folder, and a store that isn't older (V36)", () => {
  it("migrates another folder, and gives its STORE_OLDER the first words, git not asked", async () => {
    const other = await ran(OLDER, BY_COMMIT, MIGRATE, { storeDir: "/elsewhere" });
    expect([other.migrated.at(-1), other.landedAsked]).toEqual(["brought up sqlite", []]);
    const read = await ran(OLDER, BY_COMMIT, ["slices"], { storeDir: "/elsewhere" });
    expect(read.words).toMatch(
      /^dalbo: STORE_OLDER: the store at \/elsewhere\/0123456789ab was made by an older dalbo: /u,
    );
    const test = await ran(OLDER, BY_COMMIT, MIGRATE, { testStoreDir: SHARED });
    expect([test.migrated.at(-1), test.landedAsked]).toEqual(["brought up sqlite", []]);
  });

  it("migrates the shared store released, and not from a source in no checkout (slice-045b)", async () => {
    expect((await ran(OLDER, { is: "landed" }, MIGRATE)).migrated.at(-1)).toBe("brought up sqlite");
    const nowhere = await ran(OLDER, { is: "not-a-checkout" }, MIGRATE);
    expect([nowhere.words, nowhere.migrated]).toEqual([
      expect.stringContaining("isn't released: it's in no checkout, so nothing says what it is\n"),
      [],
    ]);
  });

  it.for([
    ["landed", null],
    ["not-on-main", "it was built from a commit that hadn't landed on main"],
    ["uncommitted", "it was built with changes that weren't committed"],
  ] as const)("asks a build alone, and never git: built %s (slice-045b)", async ([from, why]) => {
    // Arrange
    const landedAsked: FilePath[] = [];
    const running: RunningDalbo = {
      kind: "built",
      build: buildSchema.parse({
        builtAt: "2026-12-24T16:00:00.000Z",
        commit: "a".repeat(40),
        from,
        content: "c".repeat(64),
        files: 1,
      }),
    };

    // Act
    const { words, migrated } = await ran(OLDER, "fails", MIGRATE, {
      code: { running, landedAsked },
    });

    // Assert
    expect(landedAsked).toEqual([]);
    expect(migrated.at(-1)).toBe(why === null ? "brought up sqlite" : undefined);
    if (why !== null)
      expect(words).toContain(`DALBO_UNRELEASED: this dalbo isn't released: ${why}\n`);
  });

  it("refuses a build that can't say which it is (slice-045b)", async () => {
    // Arrange
    const running: RunningDalbo = { kind: "built-unknown", why: shownWords("build.json is gone") };

    // Act
    const { words, migrated } = await ran(OLDER, { is: "landed" }, MIGRATE, { code: { running } });

    // Assert
    expect(migrated).toEqual([]);
    expect(words).toContain("isn't released: it can't say which build it is: build.json is gone\n");
  });

  it("opens a current shared store, and refuses one not set up STORE_NOT_SET_UP, as any dalbo, git not asked", async () => {
    const current = await ran(SET_UP, BY_COMMIT, ["slices"]);
    expect([current.words, current.landedAsked]).toEqual(["dalbo: no slices", []]);
    const none = await ran(NOTHING, BY_COMMIT, ["slices"]);
    expect([none.words, none.landedAsked]).toEqual([
      expect.stringMatching(/^dalbo: STORE_NOT_SET_UP: /u),
      [],
    ]);
  });
});
