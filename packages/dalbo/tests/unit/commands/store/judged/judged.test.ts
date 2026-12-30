import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { errorOf } from "#tests/helpers/plainError.ts";
import { describe, expect, expectTypeOf, it } from "vitest";
import type { Facts } from "#src/adapters/folderPorts.ts";
import { refusalFor } from "#src/commands/store/refusals.ts";
import { readConfig, configLineSchema } from "#src/facts/layout/configRead.ts";
import { migrationSchema } from "dalbo-store-interface";
import { type JudgedStore, type StoreSeen, judgedStoreOf } from "#src/facts/layout/version.ts";
import { type StoreFolder, repoIdSchema, storeFolderSchema, repoSchema } from "dalbo-facts";
import { shownWords } from "dalbo-brands";
import { cli } from "#tests/helpers/cli.ts";
import { FAKE_REPO, NOTHING, SET_UP } from "#tests/helpers/fakeLayout.ts";
import { configOf, listOf, UNREADABLE, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";
import { FOLDER, fakeOn, setUpAs, saidWith, said } from "#tests/unit/commands/store/judged/said.ts";

const OLDER = listOf(VERSION_1.slice(0, 4));

const DRAFT = migrationSchema.parse({ name: "20261213000000_draft", hash: "b".repeat(64) });

describe("a folder with no config (STORE_NOT_SET_UP; V19)", () => {
  it("is refused, saying it holds nothing, opening nothing", async () => {
    // Act
    const { fake, code, words } = await said(NOTHING);

    // Assert
    expect(code).toBe(2);
    expect(words).toBe(
      `dalbo: STORE_NOT_SET_UP: ${FOLDER} has no dalbo-store.json, and no store\n  set it up: pnpm dalbo init`,
    );
    expect(fake.opened).toStrictEqual([]);
  });

  it("says what an older dalbo made there", async () => {
    // Act
    const { words } = await said({ ...NOTHING, sqlite: "there", list: OLDER, evolu: "there" });

    // Assert
    expect(words).toMatch(/and it holds sqlite and evolu, made by an older dalbo/u);
  });
});

describe("each store judged, and only those opened (V3, V44; Done when 9)", () => {
  it("is older, and one run brings it up, however many stores there are", async () => {
    // Act
    const { words } = await said({ ...SET_UP, list: OLDER });

    // Assert
    expect(words).toMatch(
      /STORE_OLDER: the store at .* was made by an older dalbo: sqlite lacks 20261206171733_facts\n {2}bring it up to date: pnpm dalbo facts migrate$/u,
    );
  });

  it("opens SQLite alone beside an Evolu missing, and refuses the pair for it", async () => {
    // Arrange
    const seen: StoreSeen = { ...SET_UP, evolu: "absent" };

    // Act, Assert
    const alone = await saidWith(seen, { store: "sqlite" });
    expect(alone.code).toBe(0);
    const outcome = await said(seen);
    expect(outcome.words).toMatch(
      /STORE_MISSING: dalbo-db-evolu isn't in .*, and dalbo-store.json says it was made\n {2}its secrets went with it, and no backup has them\n {2}or fill it from the others under new secrets, what a relay holds under the old ones lost: pnpm dalbo facts copy/u,
    );
  });
});

describe("a store judged past use", () => {
  it("refuses a store diverged, unlisted or unreadable", async () => {
    // Act, Assert
    const outcome = await said({ ...SET_UP, list: listOf([...VERSION_1, DRAFT]) });
    expect(outcome.words).toMatch(/STORE_DIVERGED: .*its migration 20261213000000_draft/u);
    const unlisted = await said({ ...SET_UP, config: setUpAs("sqlite") });
    expect(unlisted.words).toMatch(
      /STORE_UNLISTED: dalbo-db-evolu is in .*, and dalbo-store.json doesn't name it/u,
    );
    const unreadable = await said({
      ...SET_UP,
      list: UNREADABLE,
    });
    expect(unreadable.words).toMatch(
      /STORE_UNREADABLE: .*dalbo-db.sqlite isn't a SQLite database: file is not a database/u,
    );
  });
});

describe("a config that isn't this dalbo's to read (Design 1)", () => {
  it("refuses another repo's, a mistake and a newer dalbo's config before anything", async () => {
    // Arrange
    const other = readConfig(JSON.stringify(configOf("parity", THIS_REPO, newest)));

    // Act, Assert
    const outcome = await said({ ...SET_UP, config: other });
    expect(outcome.words).toMatch(
      /STORE_WRONG_REPO: .*is dalbo-mono-repo's \(a5e9d7879587\), and this repo's id is 0123456789ab/u,
    );
    const invalid = await said({ ...SET_UP, config: readConfig("{") });
    expect(invalid.words).toMatch(/STORE_CONFIG_INVALID: .*\n.*the file: isn't JSON/u);

    // Arrange
    const format2 = JSON.stringify({ ...configOf("parity", FAKE_REPO, newest), format: 2 });

    // Act, Assert
    const later = await said({ ...SET_UP, config: readConfig(format2) });
    expect(later.words).toMatch(/STORE_DIVERGED: .*its config says format 2/u);

    // Arrange
    const newerType = {
      ...configOf("parity", FAKE_REPO, newest),
      stores: [{ id: "pg", type: "postgres" }],
    };

    // Act, Assert
    const newer = await said({ ...SET_UP, config: readConfig(JSON.stringify(newerType)) });
    expect(newer.words).toMatch(/STORE_DIVERGED: .*a store of type postgres/u);
  });
});

describe("a config and the stores beside it, judged (Design 1)", () => {
  it("refuses a SQLite file the config doesn't name, beside an Evolu it does", async () => {
    // Arrange
    const evolu = { ...SET_UP, config: setUpAs("evolu") };

    // Act, Assert
    const outcome = await said(evolu);
    expect(outcome.words).toMatch(
      /STORE_UNLISTED: dalbo-db.sqlite is in .*, and dalbo-store.json doesn't name it/u,
    );
  });

  it("is refused for facts copy too, until step 5 lets it fill a lost store", async () => {
    // Act
    const ran = await cli(fakeOn(NOTHING, {}), "facts", "copy");

    // Assert
    expect(ran.printed.join("\n")).toMatch(/STORE_NOT_SET_UP/u);
  });

  it("judges once a command (cl-rv1's Q5)", async () => {
    // Act
    const { fake } = await said(SET_UP);

    // Assert
    expect(fake.layout.looks).toBe(1);
  });
});

describe("the verdicts said that the config's read leaves out", () => {
  const where = {
    folder: storeFolderSchema.parse("/store"),
    repo: repoIdSchema.parse("0123456789ab"),
    asMe: shownWords(""),
    repoName: repoSchema.parse("dalbo-mono-repo"),
    now: () => 0,
    kept: [],
    newest: null,
  };
  const config = configOf("parity", FAKE_REPO, newest);
  const codeOf = (version: Parameters<typeof refusalFor>[0]) =>
    refusalFor(version, config, where).error.code;

  it("are refused as the config's read refuses them", () => {
    // Act, Assert
    expect(codeOf({ is: "not-set-up", found: [] })).toBe("STORE_NOT_SET_UP");
    expect(codeOf({ is: "wrong-repo", holds: repoIdSchema.parse("ffffffffffff") })).toBe(
      "STORE_WRONG_REPO",
    );
    expect(
      codeOf({ is: "config-invalid", lines: [configLineSchema.parse("format: should be 1")] }),
    ).toBe("STORE_CONFIG_INVALID");
    expect(codeOf({ is: "diverged", unknown: { format: 2 } })).toBe("STORE_DIVERGED");

    // Act
    const refused = refusalFor(
      { is: "wrong-repo", holds: repoIdSchema.parse("ffffffffffff") },
      config,
      { ...where, repo: null },
    );

    // Assert
    expect(errorOf(refused).code).toBe("STORE_WRONG_REPO");
  });
});

describe("the opens take a judged store, and nothing else (choice 5)", () => {
  it("doesn't take a folder, or an object shaped like a judged store", async () => {
    // Arrange
    type Takes = Parameters<Facts["everyRow"]>[0];

    // Assert
    expectTypeOf<StoreFolder>().not.toExtend<Takes>();
    expectTypeOf<{ readonly folder: StoreFolder }>().not.toExtend<Takes>();
    expectTypeOf<JudgedStore>().toEqualTypeOf<Takes>();

    // Arrange
    const { ctx } = fakeOn(SET_UP, {});
    const judged = judgedStoreOf(
      storeFolderSchema.parse("/store"),
      { is: "current" },
      configOf("parity", THIS_REPO, newest),
    );

    // Act, Assert
    const every = await ctx.facts.everyRow(judged, "evolu");
    await expect(every.list("sliceAdded")).resolves.toStrictEqual([]);
  });
});
