import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { NOTHING } from "#tests/helpers/fakeLayout.ts";
import { configOf, type FolderSeen, listOf, newest } from "#tests/helpers/storeConfigs.ts";
import {
  FOLDER,
  REPO,
  fakeWith,
  fakeOn,
  NAMED,
} from "#tests/unit/commands/store/init/foldersSeen.ts";

/** Version 1's stores, made with no config: the shared store as this slice finds it. */
const VERSION_1_PAIR: FolderSeen = { ...NOTHING, sqlite: "there", evolu: "there" };

const AT_NEWEST = "at 20261206171733_facts";

const WROTE = {
  sqlite: `sqlite ${AT_NEWEST}`,
  evolu: `evolu ${AT_NEWEST}`,
  parity: `sqlite ${AT_NEWEST}; evolu ${AT_NEWEST}; parity, the pair of sqlite and evolu`,
};

type Database = "sqlite" | "evolu";

describe("dalbo init on nothing (V46)", () => {
  it.each<readonly [Database | "parity", readonly Database[]]>([
    ["sqlite", ["sqlite"]],
    ["evolu", ["evolu"]],
    ["parity", ["sqlite", "evolu"]],
  ])("makes %s whole, then writes its config", async (store, over) => {
    // Arrange
    const fake = fakeOn(NOTHING);

    // Act
    const ran = await cli(fake, "init", "--store", store);

    // Assert
    expect(ran.code).toBe(0);
    expect(fake.layout.made).toStrictEqual(over);
    expect(fake.layout.written).toStrictEqual([configOf(store, REPO, newest)]);
    expect([ran.printed[0], ran.printed.at(-2)]).toStrictEqual([
      `dalbo: ${FOLDER} holds no store yet`,
      `dalbo: wrote ${FOLDER}/dalbo-store.json: ${WROTE[store]}`,
    ]);
    expect(ran.printed.at(-1)).toMatch(NAMED);
  });

  it("asks in a terminal, the JSON store first, the pair and the trio said to be for developing dalbo", async () => {
    // Arrange
    const fake = fakeWith(NOTHING, { answers: ["evolu"] });

    // Act, Assert
    const told = await cli(fake, "init");
    expect(told.code).toBe(0);
    expect(fake.layout.asked).toStrictEqual([
      {
        question: "which store should this repo keep?",
        choices: [
          "jsonl-fs: files of JSON lines in the repo's system of record, kept in git (recommended)",
          "sqlite: one SQLite file",
          "evolu: Evolu's databases, one an author",
          "parity: sqlite and evolu, kept equal, for developing dalbo",
          "trio: all three, kept equal, for developing dalbo",
        ],
      },
    ]);
    expect(fake.layout.written).toStrictEqual([configOf("evolu", REPO, newest)]);
  });
});

describe("dalbo init with no store named, and no terminal", () => {
  it("is refused, naming --store, with no terminal to ask in, writing nothing (S17)", async () => {
    // Arrange
    const fake = fakeOn(NOTHING);

    // Act
    const ran = await cli(fake, "init");

    // Assert
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n")).toMatch(/STORE_REQUIRED: .*\n.*--store/u);
    expect(fake.layout.written).toStrictEqual([]);
  });
});

describe("dalbo init on nothing, in a test's folder or after a making stopped (V46)", () => {
  it("writes no repo under TEST_DALBO_STORE_DIR, where git isn't asked", async () => {
    // Arrange
    const fake = fakeWith(NOTHING, { testStoreDir: "/tmp/store" });

    // Act
    await cli(fake, "init", "--store", "sqlite");

    // Assert
    expect(fake.layout.written).toStrictEqual([configOf("sqlite", null, newest)]);
  });

  it("makes again a SQLite file whose making was stopped, with no list", async () => {
    // Arrange
    const fake = fakeOn({ ...NOTHING, sqlite: "there", list: listOf([]) });

    // Act
    await cli(fake, "init", "--store", "sqlite");

    // Assert
    expect(fake.layout.made).toStrictEqual(["sqlite"]);
  });
});

describe("dalbo init on what an older dalbo made (V46; S15)", () => {
  it("keeps each store at the version it reads, changing none, and says what it found", async () => {
    // Arrange
    const older = VERSION_1.slice(0, 3);
    const fake = fakeOn({ ...VERSION_1_PAIR, list: listOf(older) });

    // Act
    const ran = await cli(fake, "init", "--store", "parity");

    // Assert
    expect(fake.layout.made).toStrictEqual([]);
    const [written] = fake.layout.written;
    expect(written?.stores).toMatchObject([
      { version: { name: older.at(-1)?.name } },
      { version: { name: "20261206171733_facts" } },
      { id: "parity" },
    ]);
    expect(ran.printed[0]).toBe(
      `dalbo: ${FOLDER} holds what an older dalbo made, with no config: sqlite at 20261206042022_facts, evolu at 20261206171733_facts`,
    );
  });

  it("offers what's there, and the pair only when both are (M1)", async () => {
    // Arrange
    const pair = fakeWith(VERSION_1_PAIR, { answers: ["parity"] });

    // Act
    await cli(pair, "init");

    // Assert
    expect(pair.layout.asked[0]?.choices).toHaveLength(3);

    // Arrange
    const one = fakeWith({ ...NOTHING, evolu: "there" }, { answers: ["evolu"] });

    // Act
    await cli(one, "init");

    // Assert
    expect(one.layout.asked[0]?.choices).toStrictEqual(["evolu: Evolu's databases, one an author"]);
  });
});

describe("dalbo init on a store it isn't told to keep (V46; S15)", () => {
  it("leaves a store it isn't told to keep, and names it", async () => {
    // Arrange
    const fake = fakeOn(VERSION_1_PAIR);

    // Act
    const ran = await cli(fake, "init", "--store", "sqlite");

    // Assert
    expect(fake.layout.written).toStrictEqual([configOf("sqlite", REPO, newest)]);
    expect(ran.printed).toContain(
      `dalbo: left evolu as it is: the config doesn't name it, so commands refuse it until it's moved out of ${FOLDER}`,
    );
  });
});
