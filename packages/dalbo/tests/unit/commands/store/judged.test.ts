import { describe, expect, expectTypeOf, it } from "vitest";
import type { Facts } from "../../../../src/adapters/ports.ts";
import { refusalFor } from "../../../../src/commands/store/judged.ts";
import { readConfig } from "../../../../src/facts/layout/configRead.ts";
import { configLineSchema } from "../../../../src/facts/layout/configRead.ts";
import { migrationSchema } from "../../../../src/facts/layout/config.ts";
import type { JudgedStore, StoreSeen } from "../../../../src/facts/layout/version.ts";
import { judgedStoreOf, sqliteWordsSchema } from "../../../../src/facts/layout/version.ts";
import type { StoreFolder } from "../../../../src/facts/storeWhere.ts";
import { JSONL_FS, repoIdSchema, storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { shownWords } from "dalbo-brands";
import { cli } from "../../../helpers/cli.ts";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import type { FakeOptions } from "../../../helpers/fakeContext.ts";
import { fakeContext, workspaceFiles } from "../../../helpers/fakeContext.ts";
import { FAKE_REPO, NOTHING, SET_UP } from "../../../helpers/fakeLayout.ts";
import { configOf, type Held, VERSION_1 } from "../../../helpers/storeConfigs.ts";

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";
const fakeOn = (seen: StoreSeen, more: FakeOptions = {}) =>
  fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen, ...more });
const setUpAs = (stores: Held): StoreSeen["config"] =>
  readConfig(JSON.stringify(configOf(stores, FAKE_REPO)));
const said = async (seen: StoreSeen, more: FakeOptions = {}) => {
  const fake = fakeOn(seen, more);
  const ran = await cli(fake, "slices");
  return { fake, code: ran.code, words: ran.printed.join("\n") };
};
const OLDER = { migrations: VERSION_1.slice(0, 4) };
const DRAFT = migrationSchema.parse({ name: "20261213000000_draft", hash: "b".repeat(64) });

describe("a folder with no config (STORE_NOT_SET_UP; V19)", () => {
  it("is refused, saying it holds nothing, opening nothing", async () => {
    const { fake, code, words } = await said(NOTHING);
    expect(code).toBe(2);
    expect(words).toBe(
      `dalbo: STORE_NOT_SET_UP: ${FOLDER} has no dalbo-store.json, and no store\n  set it up: pnpm dalbo init`,
    );
    expect(fake.opened).toEqual([]);
  });

  it("says what an older dalbo made there", async () => {
    const { words } = await said({ ...NOTHING, sqlite: OLDER, evolu: "there" });
    expect(words).toMatch(/and it holds sqlite and evolu, made by an older dalbo/u);
  });
});

describe("DALBO_STORE, an id of the config (V20, V43)", () => {
  it("unset, opens the parity entry, or the one store", async () => {
    expect((await said(SET_UP)).fake.opened.map((o) => o.choice.kind)).toEqual(["sqlite", "evolu"]);
    const one = await said({ ...SET_UP, config: setUpAs("evolu"), sqlite: "absent" });
    expect(one.fake.opened.map((o) => o.choice.kind)).toEqual(["evolu"]);
  });

  it("set, opens the store it names, and refuses one the config doesn't have, naming its ids", async () => {
    const alone = await said(SET_UP, { store: "sqlite" });
    expect(alone.fake.opened.map((o) => o.choice.kind)).toEqual(["sqlite"]);
    const refused = await said(
      { ...SET_UP, config: setUpAs("sqlite"), evolu: "absent" },
      { store: "evolu" },
    );
    expect(refused.words).toMatch(
      /VALUE_INVALID: DALBO_STORE: evolu isn't a store .* names\n.*give sqlite, or leave it unset/u,
    );
    expect(refused.fake.opened).toEqual([]);
  });
});

describe("DALBO_STORE naming the JSON store, or any id (slice-003a3, part 4; V20)", () => {
  const TRIO: StoreSeen = { ...SET_UP, config: setUpAs("trio"), [JSONL_FS]: "there" };
  it("opens the JSON store at the root its entry names, under the store folder's lock", async () => {
    const { fake, code } = await said(TRIO, { store: JSONL_FS });
    expect(code).toBe(0);
    expect(fake.opened.map((o) => [o.folder, o.choice.kind])).toEqual([[FOLDER, JSONL_FS]]);
  });

  it("opens a store by an id that isn't its type, and refuses a type that's no id there", async () => {
    const raw = configOf("parity", FAKE_REPO);
    const renamed = JSON.stringify(raw).replaceAll('"sqlite","type"', '"main","type"');
    const ids = readConfig(renamed.replace('"stores":["sqlite"', '"stores":["main"'));
    const main = await said({ ...SET_UP, config: ids }, { store: "main" });
    expect(main.fake.opened.map((o) => o.choice.kind)).toEqual(["sqlite"]);
    expect((await said({ ...SET_UP, config: ids }, { store: "sqlite" })).words).toMatch(
      /VALUE_INVALID: DALBO_STORE: sqlite isn't a store .* names\n.*give main, evolu, parity/u,
    );
  });

  it("refuses the trio with its JSON store missing, in the others' words, naming its root and facts copy", async () => {
    const { words, fake } = await said({ ...TRIO, [JSONL_FS]: "absent" });
    expect(words).toBe(
      "dalbo: STORE_MISSING: store isn't in /records/docs/dalbo/system-of-record, and dalbo-store.json says it was made\n  fill it from the others: pnpm dalbo facts copy",
    );
    expect(fake.opened).toEqual([]);
  });

  it("names the JSON store's root beside a store lost from the store folder", async () => {
    const { words } = await said({ ...TRIO, evolu: "absent", [JSONL_FS]: "absent" });
    expect(words).toMatch(
      /^dalbo: STORE_MISSING: dalbo-db-evolu isn't in .*, and dalbo-store.json says it was made; store isn't in \/records\/docs\/dalbo\/system-of-record, and dalbo-store.json says it was made\n/u,
    );
  });
});

describe("the JSON store refusing a command (slice-003a3, Design 3, amended)", () => {
  const TRIO: StoreSeen = { ...SET_UP, config: setUpAs("trio"), [JSONL_FS]: "there" };
  const LOG = jsonPathSchema.parse(
    "/records/docs/dalbo/system-of-record/store/agents/agents.log.jsonl",
  );
  it("refuses a line before the last that isn't a fact, naming it and what to do", async () => {
    const fake = fakeOn(TRIO, { store: JSONL_FS });
    fake.json.files.set(LOG, 'not json\n{"type":"agentAdded"}\n');
    const ran = await cli(fake, "slices");
    const [first, ...todo] = ran.printed.join("\n").split("\n");
    expect([ran.code, first]).toEqual([
      2,
      expect.stringMatching(
        /^dalbo: STORE_UNREADABLE: store\/agents\/agents.log.jsonl, line 1: not JSON: /u,
      ),
    ]);
    expect(todo).toEqual([
      "  put the line back from git, in /records/docs/dalbo/system-of-record: git log -p -- store/agents/agents.log.jsonl",
      "  or move /records/docs/dalbo/system-of-record/store aside and fill it from the others: pnpm dalbo facts copy",
    ]);
  });

  it("refuses a write while another holds the store folder's lock past the wait", async () => {
    const fake = fakeOn(TRIO, { store: JSONL_FS });
    await fake.json.lock.port.tryTake(storeFolderSchema.parse(FOLDER));
    const ran = await cli(fake, "slice", "add", "--name", "one");
    expect([ran.code, ran.printed.join("\n")]).toEqual([
      2,
      `dalbo: STORE_LOCKED: another dalbo has been using the store at ${FOLDER} for more than 10 s\n  run this again once it's done`,
    ]);
  });
});

describe("each store judged, and only those opened (V3, V44; Done when 9)", () => {
  it("is older one store a run, the pair's each named", async () => {
    const { words } = await said({ ...SET_UP, sqlite: OLDER });
    expect(words).toMatch(
      /STORE_OLDER: the store at .* was made by an older dalbo: sqlite lacks 20261206171733_facts\n.*DALBO_STORE=sqlite pnpm dalbo facts migrate/u,
    );
  });

  it("opens SQLite alone beside an Evolu missing, and refuses the pair for it", async () => {
    const seen = { ...SET_UP, evolu: "absent" } as const;
    expect((await said(seen, { store: "sqlite" })).code).toBe(0);
    expect((await said(seen)).words).toMatch(
      /STORE_MISSING: dalbo-db-evolu isn't in .*, and dalbo-store.json says it was made\n {2}its secrets went with it, and no backup has them\n {2}or fill it from the others under new secrets, what a relay holds under the old ones lost: pnpm dalbo facts copy/u,
    );
  });

  it("refuses a store diverged, unlisted or unreadable", async () => {
    expect(
      (await said({ ...SET_UP, sqlite: { migrations: [...VERSION_1, DRAFT] } })).words,
    ).toMatch(/STORE_DIVERGED: .*its migration 20261213000000_draft/u);
    expect((await said({ ...SET_UP, config: setUpAs("sqlite") })).words).toMatch(
      /STORE_UNLISTED: dalbo-db-evolu is in .*, and dalbo-store.json doesn't name it/u,
    );
    expect(
      (
        await said({
          ...SET_UP,
          sqlite: { unreadable: sqliteWordsSchema.parse("file is not a database") },
        })
      ).words,
    ).toMatch(
      /STORE_UNREADABLE: .*dalbo-db.sqlite isn't a SQLite database: file is not a database/u,
    );
  });
});

describe("a config that isn't this dalbo's to read (Design 1)", () => {
  it("refuses another repo's, a mistake and a newer dalbo's config before anything", async () => {
    const other = readConfig(JSON.stringify(configOf("parity")));
    expect((await said({ ...SET_UP, config: other })).words).toMatch(
      /STORE_WRONG_REPO: .*is dalbo-mono-repo's \(a5e9d7879587\), and this repo's id is 0123456789ab/u,
    );
    expect((await said({ ...SET_UP, config: readConfig("{") })).words).toMatch(
      /STORE_CONFIG_INVALID: .*\n.*the file: isn't JSON/u,
    );
    expect(
      (
        await said({
          ...SET_UP,
          config: readConfig(JSON.stringify({ ...configOf("parity", FAKE_REPO), format: 2 })),
        })
      ).words,
    ).toMatch(/STORE_DIVERGED: .*its config says format 2/u);
    const newerType = {
      ...configOf("parity", FAKE_REPO),
      stores: [{ id: "pg", type: "postgres" }],
    };
    expect(
      (await said({ ...SET_UP, config: readConfig(JSON.stringify(newerType)) })).words,
    ).toMatch(/STORE_DIVERGED: .*a store of type postgres/u);
  });

  it("refuses a SQLite file the config doesn't name, beside an Evolu it does", async () => {
    const evolu = { ...SET_UP, config: setUpAs("evolu") };
    expect((await said(evolu)).words).toMatch(
      /STORE_UNLISTED: dalbo-db.sqlite is in .*, and dalbo-store.json doesn't name it/u,
    );
  });

  it("is refused for facts copy too, until step 5 lets it fill a lost store", async () => {
    const ran = await cli(fakeOn(NOTHING), "facts", "copy");
    expect(ran.printed.join("\n")).toMatch(/STORE_NOT_SET_UP/u);
  });

  it("judges once a command (cl-rv1's Q5)", async () => {
    const { fake } = await said(SET_UP);
    expect(fake.layout.looks).toBe(1);
  });
});

describe("the verdicts said that the config's read leaves out", () => {
  const where = {
    folder: storeFolderSchema.parse("/store"),
    repo: repoIdSchema.parse("0123456789ab"),
    asMe: shownWords(""),
    repoName: "dalbo-mono-repo",
    now: () => 0,
  };
  const config = configOf("parity", FAKE_REPO);
  const codeOf = (version: Parameters<typeof refusalFor>[0]) => {
    const refused = refusalFor(version, config, where);
    return refused.success ? null : refused.error.code;
  };

  it("are refused as the config's read refuses them", () => {
    expect(codeOf({ is: "not-set-up", found: [] })).toBe("STORE_NOT_SET_UP");
    expect(codeOf({ is: "wrong-repo", holds: repoIdSchema.parse("ffffffffffff") })).toBe(
      "STORE_WRONG_REPO",
    );
    expect(
      codeOf({ is: "config-invalid", lines: [configLineSchema.parse("format: should be 1")] }),
    ).toBe("STORE_CONFIG_INVALID");
    expect(codeOf({ is: "diverged", unknown: { format: 2 } })).toBe("STORE_DIVERGED");
    const refused = refusalFor(
      { is: "wrong-repo", holds: repoIdSchema.parse("ffffffffffff") },
      config,
      { ...where, repo: null },
    );
    expect(refused.success ? null : refused.error.code).toBe("STORE_WRONG_REPO");
  });
});

describe("the opens take a judged store, and nothing else (choice 5)", () => {
  it("doesn't take a folder, or an object shaped like a judged store", async () => {
    type Takes = Parameters<Facts["authorsIn"]>[0];
    expectTypeOf<StoreFolder>().not.toExtend<Takes>();
    expectTypeOf<{ readonly folder: StoreFolder }>().not.toExtend<Takes>();
    expectTypeOf<JudgedStore>().toEqualTypeOf<Takes>();
    const { ctx } = fakeOn(SET_UP);
    const judged = judgedStoreOf(
      storeFolderSchema.parse("/store"),
      { is: "current" },
      configOf("parity"),
    );
    await expect(ctx.facts.authorsIn(judged)).resolves.toEqual([]);
  });
});
