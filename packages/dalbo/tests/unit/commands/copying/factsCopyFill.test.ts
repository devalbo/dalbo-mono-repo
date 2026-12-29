import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { type StoreSeen, sqliteWordsSchema } from "#src/facts/layout/version.ts";
import { cli } from "#tests/helpers/cli.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO, SET_UP } from "#tests/helpers/fakeLayout.ts";
import { configOf } from "#tests/helpers/storeConfigs.ts";

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";
const setUpAs = (stores: "sqlite" | "evolu" | "parity"): StoreSeen["config"] =>
  readConfig(JSON.stringify(configOf(stores, FAKE_REPO)));
const storeOf = (seen: StoreSeen, more: FakeOptions) =>
  fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen, ...more });
const saidBy = async (
  fake: ReturnType<typeof fakeContext>,
  ...command: readonly Parameters<typeof cli>[1][]
) => {
  const done = await cli(fake, ...command);
  return { fake, code: done.code, words: done.printed.join("\n") };
};
/** `facts copy` run on a folder as it's `seen`, the fake set up with `more`. */
const copiedWith = (seen: StoreSeen, more: FakeOptions) =>
  saidBy(storeOf(seen, more), "facts", "copy");
const copied = (seen: StoreSeen) => copiedWith(seen, {});
/** Any other command, on the same. */
const slicesOn = (seen: StoreSeen) => saidBy(storeOf(seen, {}), "slices");
const SQLITE_LOST: StoreSeen = { ...SET_UP, sqlite: "absent" };
const EVOLU_LOST: StoreSeen = { ...SET_UP, evolu: "absent" };
/** SQLite alone, by the config and in the folder. */
const ONE: StoreSeen = { ...EVOLU_LOST, config: setUpAs("sqlite") };

describe("facts copy with one store (choice 9)", () => {
  it("says there's nothing to copy between, exit 0, opening nothing", async () => {
    // Act
    const { fake, code, words } = await copied(ONE);

    // Assert
    expect({ code, words }).toEqual({
      code: 0,
      words: "dalbo: nothing to copy between: the store is one",
    });
    expect(fake.opened).toEqual([]);
  });

  it("is refused, VALUE_INVALID, for DALBO_STORE naming no store of the config", async () => {
    // Act, Assert
    expect((await copiedWith(ONE, { store: "evolu" })).words).toMatch(
      /^dalbo: VALUE_INVALID: DALBO_STORE: evolu isn't a store/u,
    );
  });

  it("is so for DALBO_STORE naming one of the pair", async () => {
    // Act
    const { fake, words } = await copiedWith(SET_UP, { store: "sqlite" });

    // Assert
    expect(words).toBe("dalbo: nothing to copy between: the store is one");
    expect(fake.opened).toEqual([]);
  });
});

describe("facts copy fills a lost store, where every other command is refused (choice 9)", () => {
  it("refuses every other command, naming facts copy", async () => {
    // Act
    const { code, words } = await slicesOn(SQLITE_LOST);

    // Assert
    expect(code).toBe(2);
    expect(words).toBe(
      `dalbo: STORE_MISSING: dalbo-db.sqlite isn't in ${FOLDER}, and dalbo-store.json says it was made\n  fill it from the others: pnpm dalbo facts copy`,
    );
  });

  it("fills SQLite's apart, under the lock, and puts it in its place once whole", async () => {
    // Act
    const { fake, code, words } = await copied(SQLITE_LOST);

    // Assert
    expect(code).toBe(0);
    expect(fake.layout.filled).toEqual(["begun", "done"]);
    expect(fake.opened.filter((o) => o.choice.kind === "sqlite").map((o) => o.folder)).toEqual([
      `${FOLDER}/dalbo-store-filling`,
    ]);
    expect(words).toMatch(/^dalbo: made dalbo-db.sqlite again, filled from the others$/mu);
    expect(fake.layout.looks).toBe(2);
  });

  it("makes Evolu's folder again as its author's database opens, filling nothing apart", async () => {
    // Act
    const { fake, code } = await copied(EVOLU_LOST);

    // Assert
    expect(code).toBe(0);
    expect(fake.layout.filled).toEqual([]);
    expect(fake.opened.map((o) => o.choice.kind)).toContain("evolu");
  });
});

describe("facts copy's second look, once the lock is had (choice 9)", () => {
  it("finds another copy's filling, and fills nothing again", async () => {
    // Act
    const { fake, code } = await copiedWith(SQLITE_LOST, {
      underLock: (layout) => {
        layout.seen = SET_UP;
      },
    });

    // Assert
    expect(code).toBe(0);
    expect(fake.layout.filled).toEqual([]);
  });

  it("finds the config changed to one store once the lock is had: nothing to copy between", async () => {
    // Act
    const { words } = await copiedWith(SQLITE_LOST, {
      underLock: (layout) => {
        layout.seen = { ...SET_UP, config: setUpAs("evolu"), sqlite: "absent" };
      },
    });

    // Assert
    expect(words).toBe("dalbo: nothing to copy between: the store is one");
  });
});

describe("facts copy's second look, refused (choice 9)", () => {
  it("is refused, STORE_LOCKED, with the lock held past the wait", async () => {
    // Act
    const { fake, code, words } = await copiedWith(SQLITE_LOST, { locked: true });

    // Assert
    expect(code).toBe(2);
    expect(words).toMatch(/^dalbo: STORE_LOCKED: another dalbo has been using the store/u);
    expect(fake.layout.filled).toEqual([]);
  });

  it("is refused as every command is when there's worse beside the lost one", async () => {
    // Arrange
    const older = { ...EVOLU_LOST, sqlite: { migrations: VERSION_1.slice(0, 4) } };

    // Act, Assert
    expect((await copied(older)).words).toMatch(/^dalbo: STORE_OLDER/u);
  });

  it("is refused once the lock is had, when another dalbo left worse", async () => {
    // Act
    const { code, words } = await copiedWith(SQLITE_LOST, {
      underLock: (layout) => {
        layout.seen = { ...SQLITE_LOST, config: readConfig("{") };
      },
    });

    // Assert
    expect(code).toBe(2);
    expect(words).toMatch(/^dalbo: STORE_CONFIG_INVALID/u);
  });
});

describe("no store left to fill from (Design 1's words, no backup yet)", () => {
  it("refuses facts copy and every command, saying to start with an empty store", async () => {
    // Arrange
    const none = `dalbo: STORE_MISSING: dalbo-db.sqlite and dalbo-db-evolu aren't in ${FOLDER}, and dalbo-store.json says it was made\n  there's no backup\n  or start with an empty store: move dalbo-store.json aside`;
    const gone: StoreSeen = { ...SQLITE_LOST, evolu: "absent" };

    // Act, Assert
    expect((await copied(gone)).words).toBe(none);
    expect((await slicesOn(gone)).words).toBe(none);
  });

  it("says so for a config of one store, its store lost", async () => {
    // Act, Assert
    expect((await slicesOn({ ...ONE, sqlite: "absent" })).words).toMatch(
      /\n {2}there's no backup\n/u,
    );
  });
});

describe("STORE_UNREADABLE's words (Design 1)", () => {
  const unreadable: StoreSeen["sqlite"] = {
    unreadable: sqliteWordsSchema.parse("file is not a database"),
    problem: { is: "sqlite", number: 26 },
    beside: [],
  };

  it("with the pair: set it aside by the printed mv, named by its time, then facts copy", async () => {
    // Arrange
    const clock = [Date.UTC(2026, 11, 13, 8, 22)];

    // Act
    const { words } = await saidBy(storeOf({ ...SET_UP, sqlite: unreadable }, { clock }), "slices");

    // Assert
    expect(words).toBe(
      `dalbo: STORE_UNREADABLE: ${FOLDER}/dalbo-db.sqlite isn't a SQLite database: file is not a database\n  move it aside and fill it from the other store: mv "${FOLDER}/dalbo-db.sqlite" "${FOLDER}/dalbo-db.sqlite-aside-20261213T082200Z", then pnpm dalbo facts copy`,
    );
  });

  it("with one store: there's nothing to fill it from, and no backup", async () => {
    // Act, Assert
    expect((await slicesOn({ ...ONE, sqlite: unreadable })).words).toMatch(
      /\n {2}there's no backup\n {2}or start with an empty store/u,
    );
  });
});
