import type { ShownWords } from "dalbo-brands";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { type Migration } from "dalbo-store-interface";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import { agentSchema, factIdSchema, fileTextSchema, JSONL_FS } from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import { fakeContext, type FakeOptions, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { idsNow, OLD_MESSAGES, storeOf } from "#tests/helpers/older/oldInLogs.ts";
import {
  configOf,
  FAKE_REPO,
  type FolderSeen,
  readBack,
  SET_UP,
  newest,
} from "#tests/helpers/storeConfigs.ts";

/**
 * `facts migrate` bringing the JSON store up, its old rows rewritten, or refusing it (slice-012c,
 * Design 7, A and R8).
 */

const FOURTH = VERSION_1.at(3);
const NEWEST = VERSION_1.at(-1);
/** What the fake's asked, and its logs. */
interface Asked extends FakeOptions {
  readonly logs?: ReturnType<typeof storeOf>;
}

const migrated = async (seen: StoreSeen, more: Asked) => {
  const { logs = storeOf([]), ...options } = more;
  const fake = fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: "cl-vk7",
    seen,
    ...options,
  });
  for (const [path, text] of logs) fake.json.files.set(path, text);
  const done = await cli(fake, "facts", "migrate");
  return { fake, code: done.code, words: done.printed.join("\n") };
};

/** The trio's config, or the JSON store's alone (no SQLite or Evolu), its claim at `version`. */
const trioAt = (version: Migration | undefined, kind: "trio" | typeof JSONL_FS): StoreSeen => {
  const trio = configOf(kind, FAKE_REPO, newest);
  const stores = trio.stores.map((entry) =>
    entry.type === JSONL_FS ? { ...entry, version } : entry,
  );
  return {
    ...SET_UP,
    config: readBack({ ...trio, stores }),
    ...(kind === "trio" ? {} : { sqlite: "absent", evolu: "absent" }),
    [JSONL_FS]: "there",
  };
};
const TRIO = trioAt(NEWEST, "trio");
const OLDER = trioAt(FOURTH, "trio");
const JSON_ALONE = { store: JSONL_FS };

const ADDED = VERSION_1.slice(4).map(({ name }) => name);
const CURRENT = `dalbo: jsonl-fs: current, added ${ADDED.join(", ")}: every row read, no backup, its history being git's`;
const OTHERS = ["dalbo: sqlite: already current", "dalbo: evolu: already current"];
const READ = "read the JSON store's rows";
const REWROTE = "rewrote 2 of the JSON store's rows, by cl-vk7";
const KEPT = "kept what each is brought to";
const DONE = "took away what was kept";

describe("facts migrate brings the JSON store up, every row read (slice-012c, Design 7, A)", () => {
  it("says the JSON store, named alone, is current, and changes nothing", async () => {
    // Act
    const { fake, code, words } = await migrated(TRIO, JSON_ALONE);

    // Assert
    expect({ code, words }).toStrictEqual({
      code: 0,
      words: "dalbo: jsonl-fs: already current",
    });
    expect([fake.layout.migrated, fake.layout.written]).toStrictEqual([[READ, DONE], []]);
  });

  it("brings an older one up: its rows read, its claim moved to the newest, nothing backed up", async () => {
    // Act
    const { fake, code, words } = await migrated(OLDER, {});

    // Assert
    expect({ code, words }).toStrictEqual({ code: 0, words: [...OTHERS, CURRENT].join("\n") });
    expect(fake.layout.migrated).toStrictEqual([READ, KEPT, DONE]);
    const json = fake.layout.written.at(-1)?.stores.find((entry) => entry.type === JSONL_FS);
    expect(json?.version).toStrictEqual(NEWEST);
  });

  it("brings one up that's the store's only one, no SQLite or Evolu to rebuild, in place (cl-vk7's review, MIGRATE-J1)", async () => {
    // Act
    const { fake, code, words } = await migrated(trioAt(FOURTH, JSONL_FS), JSON_ALONE);

    // Assert
    expect({ code, words }).toStrictEqual({ code: 0, words: CURRENT });
    expect(fake.layout.migrated).toStrictEqual([READ, KEPT, DONE]);
    const json = fake.layout.written.at(-1)?.stores.find((entry) => entry.type === JSONL_FS);
    expect(json?.version).toStrictEqual(NEWEST);
  });
});

/** The first eight letters of the new id that a line ends with. */
const shownIdOf = (line: ShownWords) => line.slice(line.indexOf(" is now ") + 8).slice(0, 8);

describe("facts migrate on the JSON store, its old rows rewritten (slice-012c, R8)", () => {
  it("rewrites its old rows, signed by the runner, and says each old id's new one (R8)", async () => {
    // Arrange
    const now = await idsNow();
    const each = now.map((line) => `  slikWritten ${shownIdOf(line)}`);
    const lacked = (store: "sqlite" | "evolu") => [
      `dalbo: ${store} lacked 2 rows the others had, and has them now: 2 slikWritten`,
      ...each,
    ];

    // Act
    const { fake, words } = await migrated(OLDER, { ...JSON_ALONE, logs: storeOf(OLD_MESSAGES) });

    // Assert
    expect(words).toBe(
      [
        "dalbo: jsonl-fs is the last to be brought up, so every store is made whole with it",
        ...OTHERS,
        CURRENT,
        "dalbo: rewrote 2 rows an older dalbo wrote, each written anew and labelled migrated:",
        ...now,
        ...lacked("sqlite"),
        ...lacked("evolu"),
      ].join("\n"),
    );
    expect(fake.layout.migrated).toStrictEqual([
      READ,
      KEPT,
      "gave sqlite what it lacked",
      "gave evolu what it lacked",
      REWROTE,
      DONE,
    ]);
  });
});

/** A message as an older dalbo wrote it, and after it a row of a kind no dalbo had. */
const NO_KIND = storeOf([
  ...OLD_MESSAGES.slice(0, 1),
  {
    type: "slikAsked",
    id: factIdSchema.parse("C".repeat(22)),
    author: agentSchema.parse("cl-vk7"),
    fields: { atTime: "2026-12-13T10:03:00.000Z" },
  },
]);
/** The same message, and after it a line that isn't JSON. */
const NOT_JSON = new Map(
  [...storeOf(OLD_MESSAGES.slice(0, 1))].map(([path, text]) => [
    path,
    fileTextSchema.parse(`${text}{not JSON\n`),
  ]),
);

describe("facts migrate refuses the JSON store, its claim not moved (slice-012c, Design 7, A)", () => {
  it.each([
    {
      holds: "a row of a kind no dalbo had",
      logs: NO_KIND,
      why: "slikAsked isn't a kind this dalbo knows",
    },
    { holds: "a line that isn't JSON", logs: NOT_JSON, why: "not JSON" },
  ])("refuses one holding $holds, MIGRATE_ROW_INVALID, naming it", async ({ logs, why }) => {
    // Act
    const { fake, code, words } = await migrated(OLDER, { ...JSON_ALONE, logs });

    // Assert
    const [refusal, ...rest] = words.split("\n");
    expect(refusal).toContain(
      `dalbo: MIGRATE_ROW_INVALID: store/days/2026-12-13.log.jsonl, line 2, can't be migrated: ${why}`,
    );
    expect([code, ...rest]).toStrictEqual([
      2,
      "  nothing was changed: the JSON store can't be brought up while it holds the row",
    ]);
    expect(fake.layout.written).toStrictEqual([]);
    expect(fake.json.files).toStrictEqual(new Map(logs));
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

  it("refuses it missing as any command does, where it's the one store there is", async () => {
    // Arrange
    const alone: FolderSeen = { ...trioAt(NEWEST, JSONL_FS), [JSONL_FS]: "absent" };

    // Act
    const { words } = await migrated(alone, {});

    // Assert
    expect(words).toMatch(
      /^dalbo: STORE_MISSING: store isn't in .*, and dalbo-store.json says it was made/u,
    );
  });
});
