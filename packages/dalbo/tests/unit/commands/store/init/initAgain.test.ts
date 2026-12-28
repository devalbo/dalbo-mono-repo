import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import type { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { migrationSchema } from "dalbo-store-interface";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { type StoreSeen, sqliteWordsSchema } from "#src/facts/layout/version.ts";
import { cli } from "#tests/helpers/cli.ts";
import { fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { changed, configOf, rawConfigOf, NOTHING, SET_UP } from "#tests/helpers/storeConfigs.ts";
import {
  FOLDER,
  REPO,
  fakeWith,
  fakeOn,
  NAMED,
} from "#tests/unit/commands/store/init/foldersSeen.ts";

/** A config of the fake repo's, from data built for this one's. */
const ours = (data: ReturnType<typeof rawConfigOf>): ReturnType<typeof rawConfigOf> => ({
  ...data,
  repo: REPO,
});

const sixth = () => migrationSchema.parse({ name: "20261213000000_facts", hash: "a".repeat(64) });

const configRead = (
  data: ReturnType<typeof rawConfigOf> | ReturnType<typeof configOf>,
): StoreSeen["config"] => readConfig(JSON.stringify(data));

describe("dalbo init on a folder set up (V46; S16; V9)", () => {
  it("says what the config holds and changes nothing, --store naming another too", async () => {
    // Arrange
    const fake = fakeOn(SET_UP);
    const setUp = `dalbo: ${FOLDER} is set up: sqlite at 20261206171733_facts; evolu at 20261206171733_facts; parity, the pair of sqlite and evolu`;

    // Act
    const first = await cli(fake, "init", "--store", "evolu");

    // Assert
    expect(first.printed[0]).toBe(setUp);
    expect(first.printed[1]).toMatch(NAMED);

    // Act, Assert
    expect(await cli(fake, "init", "--store", "evolu")).toEqual({
      code: 0,
      printed: [setUp, "dalbo: nothing changed"],
    });
    expect(fake.layout).toMatchObject({ made: [], written: [] });
  });

  it("says the config another init wrote while it waited for the lock, making nothing", async () => {
    // Arrange
    const fake = fakeWith(NOTHING, {
      underLock: (layout) => {
        layout.seen = { ...layout.seen, config: configRead(configOf("evolu", REPO)) };
      },
    });

    // Act
    const ran = await cli(fake, "init", "--store", "sqlite");

    // Assert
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
    // Arrange
    const clock = Array.from({ length: 60 }, (_, second) => Date.UTC(2026, 11, 5, 23, 0, second));
    const fake = fakeWith(SET_UP, { clock });

    // Act
    await cli(fake, "init", "--store", "sqlite");

    // Arrange
    fake.files.set("/repo/package.json", JSON.stringify({ name: "renamed" }));

    // Act
    const again = await cli(fake, "init", "--store", "sqlite");

    // Assert
    expect(again.printed.at(-1)).toMatch(
      /^dalbo: repo named renamed: [\w-]{8} to sqlite and evolu$/u,
    );
    expect(namesIn(fake).toSorted()).toEqual(["dalbo-mono-repo", "renamed"]);

    // Act, Assert
    expect((await cli(fake, "init", "--store", "sqlite")).printed.at(-1)).toBe(
      "dalbo: nothing changed",
    );
  });
});

describe("dalbo init while another dalbo holds the lock", () => {
  it("is refused while another dalbo holds the lock", async () => {
    // Act
    const ran = await cli(fakeWith(NOTHING, { locked: true }), "init", "--store", "sqlite");

    // Assert
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n")).toMatch(/STORE_LOCKED: another dalbo has been using the store/u);
  });

  it("is refused on a store set up while another dalbo holds the lock, naming nothing (slice-022a, A16)", async () => {
    // Arrange
    const fake = fakeWith(SET_UP, { locked: true });

    // Act
    const ran = await cli(fake, "init", "--store", "sqlite");

    // Assert
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n")).toMatch(/STORE_LOCKED: another dalbo has been using the store/u);
    expect([...fake.rows.sqlite.values()].filter(({ fact }) => fact.type === "repoNamed")).toEqual(
      [],
    );
  });
});

const REFUSED: readonly (readonly [Parameters<typeof shownWords>[0], StoreSeen, RegExp])[] = [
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
    {
      ...NOTHING,
      sqlite: {
        unreadable: sqliteWordsSchema.parse("file is not a database"),
        problem: { is: "sqlite", number: 26 },
        beside: [],
      },
    },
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
    // Arrange
    const fake = fakeOn(seen);

    // Act
    const ran = await cli(fake, "init", "--store", "sqlite");

    // Assert
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n")).toMatch(words);
    expect(fake.layout).toMatchObject({ made: [], written: [] });
  });

  it("is refused AUTHOR_REQUIRED with no author", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles(), seen: NOTHING });

    // Act, Assert
    expect((await cli(fake, "init", "--store", "sqlite")).printed.join("\n")).toMatch(
      /AUTHOR_REQUIRED/u,
    );
  });
});
