import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { type Migration } from "dalbo-store-interface";
import { readConfig } from "../../../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../../../src/facts/layout/version.ts";
import { factIdSchema, JSONL_FS } from "dalbo-facts";
import { cli } from "../../../../helpers/cli.ts";
import { fakeContext, type FakeOptions, workspaceFiles } from "../../../../helpers/fakeContext.ts";
import { FAKE_REPO, SET_UP } from "../../../../helpers/fakeLayout.ts";
import { configOf } from "../../../../helpers/storeConfigs.ts";

/**
 * `facts migrate` bringing the JSON store up, its old rows rewritten, or refusing it (slice-012c,
 * Design 7, A and R8).
 */

const FOURTH = VERSION_1.at(3);
const NEWEST = VERSION_1.at(-1);
const migrated = async (
  seen: StoreSeen,
  more: FakeOptions,
  ...args: readonly ("--reviewed" | "0123456789ab")[]
) => {
  const fake = fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen, ...more });
  const done = await cli(fake, "facts", "migrate", ...args);
  return { fake, code: done.code, words: done.printed.join("\n") };
};

/** The trio's config, or the JSON store's alone (no SQLite or Evolu), its claim at `version`. */
const trioAt = (version: Migration | undefined, kind: "trio" | typeof JSONL_FS): StoreSeen => {
  const trio = configOf(kind, FAKE_REPO);
  const stores = trio.stores.map((entry) =>
    entry.type === JSONL_FS ? { ...entry, version } : entry,
  );
  return {
    ...SET_UP,
    config: readConfig(JSON.stringify({ ...trio, stores })),
    ...(kind === "trio" ? {} : { sqlite: "absent", evolu: "absent" }),
    [JSONL_FS]: "there",
  };
};
const TRIO = trioAt(NEWEST, "trio");
const OLDER = trioAt(FOURTH, "trio");
const JSON_ALONE = { store: JSONL_FS };

const ADDED = VERSION_1.slice(4).map(({ name }) => name);
const CURRENT = `dalbo: jsonl-fs: current, added ${ADDED.join(", ")}: every row read, no backup, its history being git's`;
const REWROTE = "rewrote the JSON store's old rows, by cl-vk7 for 20261220162356_facts";
const idOf = (letter: "A" | "B" | "C" | "D") => factIdSchema.parse(letter.repeat(22));
const OLD_A = idOf("A");
const NEW_A = idOf("B");
const OLD_B = idOf("C");
const NEW_B = idOf("D");

describe("facts migrate brings the JSON store up, every row read (slice-012c, Design 7, A)", () => {
  it("says the JSON store, named alone, is current, and changes nothing", async () => {
    // Act
    const { fake, code, words } = await migrated(TRIO, JSON_ALONE);

    // Assert
    expect({ code, words }).toEqual({ code: 0, words: "dalbo: jsonl-fs: already current" });
    expect([fake.layout.migrated, fake.layout.written]).toEqual([[], []]);
  });

  it("brings an older one up: its rows read, its claim moved to the newest, nothing backed up", async () => {
    // Act
    const { fake, code, words } = await migrated(OLDER, JSON_ALONE);

    // Assert
    expect({ code, words }).toEqual({ code: 0, words: CURRENT });
    expect(fake.layout.migrated).toEqual([REWROTE]);
    const json = fake.layout.written.at(-1)?.stores.find((entry) => entry.type === JSONL_FS);
    expect(json?.version).toEqual(NEWEST);
  });

  it("brings one up that's the store's only one, no SQLite or Evolu to rebuild, in place (cl-vk7's review, MIGRATE-J1)", async () => {
    // Act
    const { fake, code, words } = await migrated(trioAt(FOURTH, JSONL_FS), JSON_ALONE);

    // Assert
    expect({ code, words }).toEqual({ code: 0, words: CURRENT });
    expect(fake.layout.migrated).toEqual([REWROTE]);
    const json = fake.layout.written.at(-1)?.stores.find((entry) => entry.type === JSONL_FS);
    expect(json?.version).toEqual(NEWEST);
  });
});

describe("facts migrate on the JSON store, its old rows rewritten (slice-012c, R8)", () => {
  it("rewrites its old rows, signed by the runner, and says each old id's new one (R8)", async () => {
    // Arrange
    const ids = new Map([
      [OLD_A, NEW_A],
      [OLD_B, NEW_B],
    ]);

    // Act
    const { fake, words } = await migrated(OLDER, { ...JSON_ALONE, rewritten: ids });

    // Assert
    expect(words).toBe(
      [
        CURRENT,
        "dalbo: rewrote 2 rows an older dalbo wrote, each written anew and labelled migrated:",
        `  ${OLD_A} is now ${NEW_A}`,
        `  ${OLD_B} is now ${NEW_B}`,
      ].join("\n"),
    );
    expect(fake.layout.migrated).toEqual([REWROTE]);
  });

  it("says it current on a second run too, a review's hash given", async () => {
    // Act
    const done = await migrated(TRIO, JSON_ALONE, "--reviewed", "0123456789ab");

    // Assert
    expect([done.code, done.words]).toEqual([0, "dalbo: jsonl-fs: already current"]);
  });
});

describe("facts migrate refuses the JSON store, its claim not moved (slice-012c, Design 7, A)", () => {
  it("refuses one holding a row this dalbo doesn't read, MIGRATE_ROW_INVALID, naming it", async () => {
    // Act
    const { fake, code, words } = await migrated(OLDER, { ...JSON_ALONE, rewriteJsonFails: "row" });

    // Assert
    expect({ code, words }).toEqual({
      code: 2,
      words:
        "dalbo: MIGRATE_ROW_INVALID: store/days/d.log.jsonl, line 3, can't be migrated: slikAsked isn't a kind\n  nothing was changed: the JSON store can't be brought up while it holds the row",
    });
    expect(fake.layout.written).toEqual([]);
  });

  it("says a log not read, or the config not written, MIGRATE_FAILED, nothing lost", async () => {
    // Act
    const unread = await migrated(OLDER, { ...JSON_ALONE, rewriteJsonFails: "read" });

    // Assert
    expect(unread.words).toMatch(
      /^dalbo: MIGRATE_FAILED: the JSON store's logs: permission denied/u,
    );

    // Act
    const unwritten = await migrated(OLDER, { ...JSON_ALONE, migrateFails: "writeConfig" });

    // Assert
    expect(unwritten.words).toMatch(/^dalbo: MIGRATE_FAILED: the config: disk full/u);
  });
});

describe("facts migrate refuses the JSON store before it's read", () => {
  it("refuses an unreleased dalbo, DALBO_UNRELEASED, reading nothing", async () => {
    // Act
    const done = await migrated(OLDER, {
      ...JSON_ALONE,
      rewriteJsonFails: "read",
      code: { landed: { is: "not-landed", why: "commit" } },
    });

    // Assert
    expect(done.words).toMatch(/^dalbo: DALBO_UNRELEASED: /u);
  });

  it("refuses it missing as any command does, and names a run for each store, its own too (slice-030)", async () => {
    // Act, Assert
    expect((await migrated({ ...TRIO, [JSONL_FS]: "absent" }, JSON_ALONE)).words).toMatch(
      /^dalbo: STORE_MISSING: store isn't in .*, and dalbo-store.json says it was made/u,
    );
    expect((await migrated(TRIO, {})).words).toMatch(
      /run it for each: DALBO_STORE=sqlite pnpm dalbo facts migrate, then DALBO_STORE=evolu pnpm dalbo facts migrate, then DALBO_STORE=jsonl-fs pnpm dalbo facts migrate$/u,
    );
  });
});
