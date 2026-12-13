import { describe, expect, it } from "vitest";
import { readConfig } from "../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../src/facts/layout/version.ts";
import { sqliteWordsSchema } from "../../../src/facts/layout/version.ts";
import { cli } from "../../helpers/cli.ts";
import type { FakeOptions } from "../../helpers/fakeContext.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { FAKE_REPO, SET_UP } from "../../helpers/fakeLayout.ts";
import { configOf, VERSION_1 } from "../../helpers/storeConfigs.ts";

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";
const setUpAs = (stores: "sqlite" | "evolu" | "parity"): StoreSeen["config"] =>
  readConfig(JSON.stringify(configOf(stores, FAKE_REPO)));
const ran = async (seen: StoreSeen, more: FakeOptions = {}, command = ["facts", "copy"]) => {
  const fake = fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen, ...more });
  const done = await cli(fake, ...command);
  return { fake, code: done.code, words: done.printed.join("\n") };
};
const SQLITE_LOST: StoreSeen = { ...SET_UP, sqlite: "absent" };
const EVOLU_LOST: StoreSeen = { ...SET_UP, evolu: "absent" };

describe("facts copy with one store (choice 9)", () => {
  it("says there's nothing to copy between, exit 0, opening nothing", async () => {
    const one = { ...SET_UP, config: setUpAs("sqlite"), evolu: "absent" } as const;
    const { fake, code, words } = await ran(one);
    expect({ code, words }).toEqual({
      code: 0,
      words: "dalbo: nothing to copy between: the store is one",
    });
    expect(fake.opened).toEqual([]);
  });

  it("is refused, VALUE_INVALID, for DALBO_STORE naming no store of the config", async () => {
    const one = { ...SET_UP, config: setUpAs("sqlite"), evolu: "absent" } as const;
    expect((await ran(one, { store: "evolu" })).words).toMatch(
      /^dalbo: VALUE_INVALID: DALBO_STORE: evolu isn't a store/u,
    );
  });

  it("is so for DALBO_STORE naming one of the pair", async () => {
    const { fake, words } = await ran(SET_UP, { store: "sqlite" });
    expect(words).toBe("dalbo: nothing to copy between: the store is one");
    expect(fake.opened).toEqual([]);
  });
});

describe("facts copy fills a lost store, where every other command is refused (choice 9)", () => {
  it("refuses every other command, naming facts copy", async () => {
    const { code, words } = await ran(SQLITE_LOST, {}, ["slices"]);
    expect(code).toBe(2);
    expect(words).toBe(
      `dalbo: STORE_MISSING: dalbo-db.sqlite isn't in ${FOLDER}, and dalbo-store.json says it was made\n  fill it from the others: pnpm dalbo facts copy`,
    );
  });

  it("fills SQLite's apart, under the lock, and puts it in its place once whole", async () => {
    const { fake, code, words } = await ran(SQLITE_LOST);
    expect(code).toBe(0);
    expect(fake.layout.filled).toEqual(["begun", "done"]);
    expect(fake.opened.filter((o) => o.choice.kind === "sqlite").map((o) => o.folder)).toEqual([
      `${FOLDER}/dalbo-store-filling`,
    ]);
    expect(words).toMatch(/^dalbo: made dalbo-db.sqlite again, filled from the others$/mu);
    expect(fake.layout.looks).toBe(2);
  });

  it("makes Evolu's folder again as its author's database opens, filling nothing apart", async () => {
    const { fake, code } = await ran(EVOLU_LOST);
    expect(code).toBe(0);
    expect(fake.layout.filled).toEqual([]);
    expect(fake.opened.map((o) => o.choice.kind)).toContain("evolu");
  });
});

describe("facts copy's second look, once the lock is had (choice 9)", () => {
  it("finds another copy's filling, and fills nothing again", async () => {
    const { fake, code } = await ran(SQLITE_LOST, {
      underLock: (layout) => {
        layout.seen = SET_UP;
      },
    });
    expect(code).toBe(0);
    expect(fake.layout.filled).toEqual([]);
  });

  it("finds the config changed to one store once the lock is had: nothing to copy between", async () => {
    const { words } = await ran(SQLITE_LOST, {
      underLock: (layout) => {
        layout.seen = { ...SET_UP, config: setUpAs("evolu"), sqlite: "absent" };
      },
    });
    expect(words).toBe("dalbo: nothing to copy between: the store is one");
  });

  it("is refused, STORE_LOCKED, with the lock held past the wait", async () => {
    const { fake, code, words } = await ran(SQLITE_LOST, { locked: true });
    expect(code).toBe(2);
    expect(words).toMatch(/^dalbo: STORE_LOCKED: another dalbo is making or migrating the store/u);
    expect(fake.layout.filled).toEqual([]);
  });

  it("is refused as every command is when there's worse beside the lost one", async () => {
    const older = { ...EVOLU_LOST, sqlite: { migrations: VERSION_1.slice(0, 4) } };
    expect((await ran(older)).words).toMatch(/^dalbo: STORE_OLDER/u);
  });

  it("is refused once the lock is had, when another dalbo left worse", async () => {
    const { code, words } = await ran(SQLITE_LOST, {
      underLock: (layout) => {
        layout.seen = { ...SQLITE_LOST, config: readConfig("{") };
      },
    });
    expect(code).toBe(2);
    expect(words).toMatch(/^dalbo: STORE_CONFIG_INVALID/u);
  });
});

describe("no store left to fill from (Design 1's words, no backup yet)", () => {
  it("refuses facts copy and every command, saying to start with an empty store", async () => {
    const none = `dalbo: STORE_MISSING: dalbo-db.sqlite and dalbo-db-evolu aren't in ${FOLDER}, and dalbo-store.json says it was made\n  there's no backup\n  or start with an empty store: move dalbo-store.json aside`;
    const gone = { ...SET_UP, sqlite: "absent", evolu: "absent" } as const;
    expect((await ran(gone)).words).toBe(none);
    expect((await ran(gone, {}, ["slices"])).words).toBe(none);
  });

  it("says so for a config of one store, its store lost", async () => {
    const one = { ...SQLITE_LOST, config: setUpAs("sqlite"), evolu: "absent" } as const;
    expect((await ran(one, {}, ["slices"])).words).toMatch(/\n {2}there's no backup\n/u);
  });
});

describe("STORE_UNREADABLE's words (Design 1)", () => {
  const unreadable = { unreadable: sqliteWordsSchema.parse("file is not a database") };

  it("with the pair: set it aside by the printed mv, named by its time, then facts copy", async () => {
    const { words } = await ran(
      { ...SET_UP, sqlite: unreadable },
      { clock: [Date.UTC(2026, 11, 13, 8, 22)] },
      ["slices"],
    );
    expect(words).toBe(
      `dalbo: STORE_UNREADABLE: ${FOLDER}/dalbo-db.sqlite isn't a SQLite database: file is not a database\n  move it aside and fill it from the other store: mv "${FOLDER}/dalbo-db.sqlite" "${FOLDER}/dalbo-db.sqlite-aside-20261213T082200Z", then pnpm dalbo facts copy`,
    );
  });

  it("with one store: there's nothing to fill it from, and no backup", async () => {
    const one = {
      ...SET_UP,
      config: setUpAs("sqlite"),
      evolu: "absent",
      sqlite: unreadable,
    } as const;
    expect((await ran(one, {}, ["slices"])).words).toMatch(
      /\n {2}there's no backup\n {2}or start with an empty store/u,
    );
  });
});
