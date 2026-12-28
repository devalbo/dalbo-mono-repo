import { describe, expect, it } from "vitest";
import { migrationSchema } from "../../../../src/facts/layout/config.ts";
import { readConfig } from "../../../../src/facts/layout/configRead.ts";
import { type StoreSeen, sqliteWordsSchema } from "../../../../src/facts/layout/version.ts";
import { cli } from "../../../helpers/cli.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "../../../helpers/fakeContext.ts";
import { FAKE_REPO, NOTHING, SET_UP } from "../../../helpers/fakeLayout.ts";
import { changed, configOf, rawConfigOf, VERSION_1 } from "../../../helpers/storeConfigs.ts";

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";
const REPO = FAKE_REPO;

/** A config of the fake repo's, from data built for this one's. */
const ours = (data: ReturnType<typeof rawConfigOf>): ReturnType<typeof rawConfigOf> => ({
  ...data,
  repo: REPO,
});

const fakeWith = (seen: StoreSeen, more: FakeOptions) =>
  fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen, ...more });
const fakeOn = (seen: StoreSeen) => fakeWith(seen, {});

/** Version 1's stores, made with no config: the shared store as this slice finds it. */
const VERSION_1_PAIR: StoreSeen = { ...NOTHING, sqlite: { migrations: VERSION_1 }, evolu: "there" };
const sixth = () => migrationSchema.parse({ name: "20261213000000_facts", hash: "a".repeat(64) });
const configRead = (
  data: ReturnType<typeof rawConfigOf> | ReturnType<typeof configOf>,
): StoreSeen["config"] => readConfig(JSON.stringify(data));

const AT_NEWEST = "at 20261206171733_facts";
/** The repo's name, written by `init` (slice-003a2a, G7). */
const NAMED = /^dalbo: repo named dalbo-mono-repo: [\w-]{8} to (?:sqlite|evolu|sqlite and evolu)$/u;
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
    const fake = fakeOn(NOTHING);
    const ran = await cli(fake, "init", "--store", store);
    expect(ran.code).toBe(0);
    expect(fake.layout.made).toEqual(over);
    expect(fake.layout.written).toEqual([configOf(store, REPO)]);
    expect([ran.printed[0], ran.printed.at(-2)]).toStrictEqual([
      `dalbo: ${FOLDER} holds no store yet`,
      `dalbo: wrote ${FOLDER}/dalbo-store.json: ${WROTE[store]}`,
    ]);
    expect(ran.printed.at(-1)).toMatch(NAMED);
  });

  it("asks in a terminal, the JSON store first, the pair and the trio said to be for developing dalbo", async () => {
    const fake = fakeWith(NOTHING, { answers: ["evolu"] });
    expect((await cli(fake, "init")).code).toBe(0);
    expect(fake.layout.asked).toEqual([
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
    expect(fake.layout.written).toEqual([configOf("evolu", REPO)]);
  });

  it("is refused, naming --store, with no terminal to ask in, writing nothing (S17)", async () => {
    const fake = fakeOn(NOTHING);
    const ran = await cli(fake, "init");
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n")).toMatch(/STORE_REQUIRED: .*\n.*--store/u);
    expect(fake.layout.written).toEqual([]);
  });
});

describe("dalbo init on nothing, in a test's folder or after a making stopped (V46)", () => {
  it("writes no repo under TEST_DALBO_STORE_DIR, where git isn't asked", async () => {
    const fake = fakeWith(NOTHING, { testStoreDir: "/tmp/store" });
    await cli(fake, "init", "--store", "sqlite");
    expect(fake.layout.written).toEqual([configOf("sqlite", null)]);
  });

  it("makes again a SQLite file whose making was stopped, with no list", async () => {
    const fake = fakeOn({ ...NOTHING, sqlite: { migrations: [] } });
    await cli(fake, "init", "--store", "sqlite");
    expect(fake.layout.made).toEqual(["sqlite"]);
  });
});

describe("dalbo init on what an older dalbo made (V46; S15)", () => {
  it("keeps each store at the version it reads, changing none, and says what it found", async () => {
    const older = VERSION_1.slice(0, 3);
    const fake = fakeOn({ ...VERSION_1_PAIR, sqlite: { migrations: older } });
    const ran = await cli(fake, "init", "--store", "parity");
    expect(fake.layout.made).toEqual([]);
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
    const pair = fakeWith(VERSION_1_PAIR, { answers: ["parity"] });
    await cli(pair, "init");
    expect(pair.layout.asked[0]?.choices).toHaveLength(3);
    const one = fakeWith({ ...NOTHING, evolu: "there" }, { answers: ["evolu"] });
    await cli(one, "init");
    expect(one.layout.asked[0]?.choices).toEqual(["evolu: Evolu's databases, one an author"]);
  });

  it("leaves a store it isn't told to keep, and names it", async () => {
    const fake = fakeOn(VERSION_1_PAIR);
    const ran = await cli(fake, "init", "--store", "sqlite");
    expect(fake.layout.written).toEqual([configOf("sqlite", REPO)]);
    expect(ran.printed).toContain(
      `dalbo: left evolu as it is: the config doesn't name it, so commands refuse it until it's moved out of ${FOLDER}`,
    );
  });
});

describe("dalbo init on a folder set up (V46; S16; V9)", () => {
  it("says what the config holds and changes nothing, --store naming another too", async () => {
    const fake = fakeOn(SET_UP);
    const setUp = `dalbo: ${FOLDER} is set up: sqlite at 20261206171733_facts; evolu at 20261206171733_facts; parity, the pair of sqlite and evolu`;
    const first = await cli(fake, "init", "--store", "evolu");
    expect(first.printed[0]).toBe(setUp);
    expect(first.printed[1]).toMatch(NAMED);
    expect(await cli(fake, "init", "--store", "evolu")).toEqual({
      code: 0,
      printed: [setUp, "dalbo: nothing changed"],
    });
    expect(fake.layout).toMatchObject({ made: [], written: [] });
  });

  it("says the config another init wrote while it waited for the lock, making nothing", async () => {
    const fake = fakeWith(NOTHING, {
      underLock: (layout) => {
        layout.seen = { ...layout.seen, config: configRead(configOf("evolu", REPO)) };
      },
    });
    const ran = await cli(fake, "init", "--store", "sqlite");
    expect(ran.code).toBe(0);
    expect(ran.printed.at(-2)).toBe("dalbo: nothing changed");
    expect(ran.printed.at(-1)).toMatch(
      /^dalbo: the repo's name isn't written: STORE_MISSING: .*\n {2}run dalbo init again once the store takes writes$/su,
    );
    expect(fake.layout).toMatchObject({ made: [], written: [] });
  });
});

/** Each row's type, or the name it gives the repo; each init's own commandRan left out (slice-013a, Design 15). */
const namesIn = ({ rows }: ReturnType<typeof fakeOn>) =>
  [...rows.sqlite.values()].flatMap(({ fact }) => {
    if (fact.type === "commandRan") return [];
    return [fact.type === "repoNamed" ? fact.repoName : fact.type];
  });

describe("dalbo init naming the repo (slice-003a2a, V30, G7)", () => {
  it("names the repo again when it goes by another name, its newest name the one now (V30)", async () => {
    const clock = Array.from({ length: 60 }, (_, second) => Date.UTC(2026, 11, 5, 23, 0, second));
    const fake = fakeWith(SET_UP, { clock });
    await cli(fake, "init", "--store", "sqlite");
    fake.files.set("/repo/package.json", JSON.stringify({ name: "renamed" }));
    const again = await cli(fake, "init", "--store", "sqlite");
    expect(again.printed.at(-1)).toMatch(
      /^dalbo: repo named renamed: [\w-]{8} to sqlite and evolu$/u,
    );
    expect(namesIn(fake).toSorted()).toEqual(["dalbo-mono-repo", "renamed"]);
    expect((await cli(fake, "init", "--store", "sqlite")).printed.at(-1)).toBe(
      "dalbo: nothing changed",
    );
  });

  it("is refused while another dalbo holds the lock", async () => {
    const ran = await cli(fakeWith(NOTHING, { locked: true }), "init", "--store", "sqlite");
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n")).toMatch(/STORE_LOCKED: another dalbo has been using the store/u);
  });

  it("is refused on a store set up while another dalbo holds the lock, naming nothing (slice-022a, A16)", async () => {
    const fake = fakeWith(SET_UP, { locked: true });
    const ran = await cli(fake, "init", "--store", "sqlite");
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n")).toMatch(/STORE_LOCKED: another dalbo has been using the store/u);
    expect([...fake.rows.sqlite.values()].filter(({ fact }) => fact.type === "repoNamed")).toEqual(
      [],
    );
  });
});

const REFUSED: readonly (readonly [string, StoreSeen, RegExp])[] = [
  [
    "a SQLite file a newer dalbo migrated",
    { ...NOTHING, sqlite: { migrations: [...VERSION_1, sixth()] } },
    /STORE_DIVERGED: .*its migration 20261213000000_facts/u,
  ],
  [
    "another repo's config",
    { ...SET_UP, config: configRead(configOf("sqlite", { id: "ffffffffffff", name: "other" })) },
    /STORE_WRONG_REPO: the store at .* is other's \(ffffffffffff\), and this repo's id is 0123456789ab/u,
  ],
  [
    "another repo's config with a mistake in it",
    {
      ...SET_UP,
      config: configRead({ ...changed("sqlite", ["repo", "id"], "ffffffffffff"), extra: 1 }),
    },
    /STORE_WRONG_REPO: the store at .* is another repo's \(ffffffffffff\)/u,
  ],
  [
    "a config with a mistake",
    { ...SET_UP, config: configRead(ours(changed("sqlite", ["format"], "1"))) },
    /STORE_CONFIG_INVALID: .*dalbo-store.json isn't a store's config\n.*format: should be 1/u,
  ],
  [
    "a newer dalbo's config",
    { ...SET_UP, config: configRead({ ...ours(rawConfigOf("sqlite")), format: 2 }) },
    /STORE_DIVERGED: .*its config says format 2/u,
  ],
  [
    "a newer dalbo's store type",
    { ...SET_UP, config: configRead(ours(changed("sqlite", ["stores", 0, "type"], "postgres"))) },
    /STORE_DIVERGED: .*a store of type postgres/u,
  ],
  [
    "a SQLite file it can't read",
    { ...NOTHING, sqlite: { unreadable: sqliteWordsSchema.parse("file is not a database") } },
    /STORE_UNREADABLE: .*dalbo-db.sqlite isn't a SQLite database: file is not a database/u,
  ],
  [
    "a SQLite file with a migration this dalbo doesn't know",
    {
      ...NOTHING,
      sqlite: {
        migrations: [
          ...VERSION_1.slice(0, 2),
          migrationSchema.parse({ ...VERSION_1[3], name: "20261213000000_draft" }),
        ],
      },
    },
    /STORE_DIVERGED: .*its migration 20261213000000_draft/u,
  ],
];

describe("dalbo init's refusals, as any command's (V46)", () => {
  it.each(REFUSED)("refuses %s, writing nothing", async (_, seen, words) => {
    const fake = fakeOn(seen);
    const ran = await cli(fake, "init", "--store", "sqlite");
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n")).toMatch(words);
    expect(fake.layout).toMatchObject({ made: [], written: [] });
  });

  it("is refused AUTHOR_REQUIRED with no author", async () => {
    const fake = fakeContext({ files: workspaceFiles(), seen: NOTHING });
    expect((await cli(fake, "init", "--store", "sqlite")).printed.join("\n")).toMatch(
      /AUTHOR_REQUIRED/u,
    );
  });
});
