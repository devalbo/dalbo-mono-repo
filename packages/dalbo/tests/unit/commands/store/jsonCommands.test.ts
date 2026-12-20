import { describe, expect, it } from "vitest";
import { type Migration, storeEntrySchema } from "../../../../src/facts/layout/config.ts";
import { readConfig } from "../../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../../src/facts/layout/version.ts";
import { factIdSchema } from "../../../../src/facts/schema.ts";
import { cli } from "../../../helpers/cli.ts";
import { fakeContext, type FakeOptions, workspaceFiles } from "../../../helpers/fakeContext.ts";
import { FAKE_REPO, NOTHING, SET_UP } from "../../../helpers/fakeLayout.ts";
import { configOf, VERSION_1 } from "../../../helpers/storeConfigs.ts";
import { JSONL_FS } from "../../../../src/facts/storeWhere.ts";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import { exportedOf, ZIP } from "../../../helpers/exportZips.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";
import { CLANKER } from "../../../helpers/sliceCommands.ts";

/**
 * The JSON store's commands: `dalbo init` making it, alone or in the trio, at the root given
 * (slice-003a3, Design 6); `facts migrate` bringing it up, its old rows rewritten (slice-012c,
 * Design 7, A and R8); `facts import` building it apart, at the root given (item 166).
 */

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";
const ROOT = "/records/docs/dalbo/system-of-record";
const AT_NEWEST = "at 20261206171733_facts";

const fakeOn = (more: FakeOptions = {}) =>
  fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen: NOTHING, ...more });

/** Nothing made, and no config written: a refusal's. */
const UNCHANGED = { made: [], jsonMade: [], written: [] };

/** The root the config written names. */
const rootWritten = ({ layout }: ReturnType<typeof fakeOn>): string | undefined => {
  const entry = layout.written[0]?.stores.find(({ type }) => type === JSONL_FS);
  const read = storeEntrySchema.safeParse(entry);
  return read.success && read.data.type === JSONL_FS ? read.data.config.root : undefined;
};

describe("dalbo init --store jsonl-fs or trio, at --root (Done when 6)", () => {
  it("makes the JSON store alone at the root, then writes its config, and names the repo in it", async () => {
    const fake = fakeOn();
    const { code, printed } = await cli(fake, "init", "--store", "jsonl-fs", "--root", ROOT);
    expect(code).toBe(0);
    expect(fake.layout).toMatchObject({
      made: [],
      jsonMade: [ROOT],
      written: [configOf(JSONL_FS, FAKE_REPO)],
    });
    expect(printed.slice(0, 3)).toEqual([
      `dalbo: ${FOLDER} holds no store yet`,
      `dalbo: made jsonl-fs, whole, at ${ROOT}/store`,
      `dalbo: wrote ${FOLDER}/dalbo-store.json: jsonl-fs ${AT_NEWEST}, its root ${ROOT}`,
    ]);
    expect(printed[3]).toMatch(/^dalbo: repo named dalbo-mono-repo: [\w-]{8} to jsonl-fs$/u);
    expect((await cli(fake, "slices")).code).toBe(0);
  });

  it("makes the three for the trio, its parity entry naming them", async () => {
    const fake = fakeOn();
    const { printed } = await cli(fake, "init", "--store", "trio", "--root", ROOT);
    expect(fake.layout).toMatchObject({
      made: ["sqlite", "evolu"],
      jsonMade: [ROOT],
      written: [configOf("trio", FAKE_REPO)],
    });
    expect(printed.join("\n")).toContain("; parity, the trio of sqlite, evolu and jsonl-fs");
    expect(printed.at(-1)).toMatch(/to sqlite, evolu and jsonl-fs$/u);
  });

  it("keeps a JSON store already under the root as it is, as a clone of the repo has", async () => {
    const fake = fakeOn({ jsonThere: true });
    const { printed } = await cli(fake, "init", "--store", "jsonl-fs", "--root", ROOT);
    expect(printed).toContain(`dalbo: kept jsonl-fs as it is, at ${ROOT}/store`);
  });

  it("leaves a store it found and wasn't told to keep", async () => {
    const fake = fakeOn({ seen: { ...NOTHING, sqlite: { migrations: VERSION_1 } } });
    const { printed } = await cli(fake, "init", "--store", "jsonl-fs", "--root", ROOT);
    expect(printed.join("\n")).toMatch(/^dalbo: left sqlite as it is: /mu);
  });
});

describe("dalbo init's root, read from where dalbo is run, as a shell would", () => {
  it.each([
    ["docs/record", "/repo/packages/p/docs/record"],
    ["~/record", "/home/me/record"],
    ["/linked", "/where/it/is"],
  ])("reads %s as %s", async (typed, root) => {
    const fake = fakeOn({ links: { "/linked": "/where/it/is" } });
    await cli(fake, "init", "--store", "jsonl-fs", "--root", typed);
    expect(rootWritten(fake)).toBe(root);
  });

  it("asks for it in a terminal, once the JSON store is picked", async () => {
    const fake = fakeOn({ answers: ["jsonl-fs", "docs/record"] });
    expect((await cli(fake, "init")).code).toBe(0);
    expect(fake.layout.asked.map(({ question }) => question)).toEqual([
      "which store should this repo keep?",
      "which folder is this repo's system of record? the JSON store goes in its store/:",
    ]);
    expect(rootWritten(fake)).toBe("/repo/packages/p/docs/record");
  });
});

describe("dalbo init's root, refused, nothing made", () => {
  it.each(["jsonl-fs", "trio"])(
    "is refused, ROOT_REQUIRED, for %s with none and no terminal to ask in",
    async (store) => {
      const fake = fakeOn();
      const { code, printed } = await cli(fake, "init", "--store", store);
      expect({ code, words: printed.join("\n") }).toEqual({
        code: 2,
        words:
          "dalbo: ROOT_REQUIRED: the JSON store's root isn't given, and there's no terminal to ask in\n  say it, the system of record's folder: --root <folder>",
      });
      expect(fake.layout).toMatchObject(UNCHANGED);
    },
  );

  it.each([
    [
      "given for a store that isn't the JSON store's",
      ["sqlite", ROOT],
      {},
      /it's the JSON store's, and sqlite keeps none\n {2}leave it out, or give --store jsonl-fs or trio/u,
    ],
    ["the whole disk", [JSONL_FS, "/"], {}, /--root: \/ can't be the JSON store's root/u],
    [
      "one it can't write in",
      ["trio", ROOT],
      { rootRefused: true },
      /system-of-record\/store can't be made: EACCES: permission denied/u,
    ],
  ] as const)("is refused, VALUE_INVALID, %s", async (_, [store, root], more, words) => {
    const fake = fakeOn(more);
    const { code, printed } = await cli(fake, "init", "--store", store, "--root", root);
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^dalbo: VALUE_INVALID: /u);
    expect(printed.join("\n")).toMatch(words);
    expect(fake.layout).toMatchObject(UNCHANGED);
  });
});

const FOURTH = VERSION_1.at(3);
const NEWEST = VERSION_1.at(-1);
const migrated = async (seen: StoreSeen, more: FakeOptions = {}, ...args: readonly string[]) => {
  const fake = fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen, ...more });
  const done = await cli(fake, "facts", "migrate", ...args);
  return { fake, code: done.code, words: done.printed.join("\n") };
};

/** The trio's config, the JSON store's claim at `version`. */
const trioAt = (version: Migration | undefined): StoreSeen => {
  const trio = configOf("trio", FAKE_REPO);
  const stores = trio.stores.map((entry) =>
    entry.type === JSONL_FS ? { ...entry, version } : entry,
  );
  return {
    ...SET_UP,
    config: readConfig(JSON.stringify({ ...trio, stores })),
    [JSONL_FS]: "there",
  };
};
const TRIO = trioAt(NEWEST);
const OLDER = trioAt(FOURTH);
const JSON_ALONE = { store: JSONL_FS };

const ADDED = VERSION_1.slice(4).map(({ name }) => name);
const CURRENT = `dalbo: jsonl-fs: current, added ${ADDED.join(", ")}: every row read, no backup, its history being git's`;
const REWROTE = "rewrote the JSON store's old rows, by cl-vk7 for 20261220162356_facts";
const idOf = (letter: string) => factIdSchema.parse(letter.repeat(22));
const [OLD_A, NEW_A, OLD_B, NEW_B] = [idOf("A"), idOf("B"), idOf("C"), idOf("D")] as const;

describe("facts migrate brings the JSON store up, every row read (slice-012c, Design 7, A)", () => {
  it("says the JSON store, named alone, is current, and changes nothing", async () => {
    const { fake, code, words } = await migrated(TRIO, JSON_ALONE);
    expect({ code, words }).toEqual({ code: 0, words: "dalbo: jsonl-fs: already current" });
    expect([fake.layout.migrated, fake.layout.written]).toEqual([[], []]);
  });

  it("brings an older one up: its rows read, its claim moved to the newest, nothing backed up", async () => {
    const { fake, code, words } = await migrated(OLDER, JSON_ALONE);
    expect({ code, words }).toEqual({ code: 0, words: CURRENT });
    expect(fake.layout.migrated).toEqual([REWROTE]);
    const json = fake.layout.written.at(-1)?.stores.find((entry) => entry.type === JSONL_FS);
    expect(json?.version).toEqual(NEWEST);
  });

  it("rewrites its old rows, signed by the runner, and says each old id's new one (R8)", async () => {
    const ids = new Map([
      [OLD_A, NEW_A],
      [OLD_B, NEW_B],
    ]);
    const { fake, words } = await migrated(OLDER, { ...JSON_ALONE, rewritten: ids });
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
    const done = await migrated(TRIO, JSON_ALONE, "--reviewed", "0123456789ab");
    expect([done.code, done.words]).toEqual([0, "dalbo: jsonl-fs: already current"]);
  });
});

describe("facts migrate refuses the JSON store, its claim not moved (slice-012c, Design 7, A)", () => {
  it("refuses one holding a row this dalbo doesn't read, MIGRATE_ROW_INVALID, naming it", async () => {
    const { fake, code, words } = await migrated(OLDER, { ...JSON_ALONE, rewriteJsonFails: "row" });
    expect({ code, words }).toEqual({
      code: 2,
      words:
        "dalbo: MIGRATE_ROW_INVALID: store/days/d.log.jsonl, line 3, can't be migrated: slikAsked isn't a kind\n  nothing was changed: the JSON store can't be brought up while it holds the row",
    });
    expect(fake.layout.written).toEqual([]);
  });

  it("says a log not read, or the config not written, MIGRATE_FAILED, nothing lost", async () => {
    const unread = await migrated(OLDER, { ...JSON_ALONE, rewriteJsonFails: "read" });
    expect(unread.words).toMatch(
      /^dalbo: MIGRATE_FAILED: the JSON store's logs: permission denied/u,
    );
    const unwritten = await migrated(OLDER, { ...JSON_ALONE, migrateFails: "writeConfig" });
    expect(unwritten.words).toMatch(/^dalbo: MIGRATE_FAILED: the config: disk full/u);
  });

  it("refuses an unreleased dalbo, DALBO_UNRELEASED, reading nothing", async () => {
    const code = { landed: { is: "not-landed", why: "commit" } } as const;
    const done = await migrated(OLDER, { ...JSON_ALONE, rewriteJsonFails: "read", code });
    expect(done.words).toMatch(/^dalbo: DALBO_UNRELEASED: /u);
  });

  it("refuses it missing as any command does, and names only SQLite's and Evolu's runs", async () => {
    expect((await migrated({ ...TRIO, [JSONL_FS]: "absent" }, JSON_ALONE)).words).toMatch(
      /^dalbo: STORE_MISSING: store isn't in .*, and dalbo-store.json says it was made/u,
    );
    expect((await migrated(TRIO)).words).toMatch(
      /run it for each: DALBO_STORE=sqlite pnpm dalbo facts migrate, then DALBO_STORE=evolu pnpm dalbo facts migrate$/u,
    );
  });
});

/** A fake with no store, the zip of a slice's row at `facts.zip`, importing as `store`. */
const importOn = async (store: string, more: FakeOptions = {}) => {
  const fake = fakeOn({ store, authors: [CLANKER], ...more });
  fake.bytes.set(ZIP, await exportedOf([{ fact: sliceAddedFact(), author: CLANKER }]));
  return fake;
};

describe("facts import into a JSON store, at --root (slice-012c, item 166; msg 504)", () => {
  it.each([
    ["jsonl-fs", [], null, "2"],
    ["trio", ["made sqlite", "made evolu"], null, "2"],
    ["jsonl-fs", [], "kept by hand\n", "1, 1 left as they are"],
  ])("builds %s apart, checked, then put in place", async (store, made, kept, pages) => {
    const fake = await importOn(store);
    const slices = jsonPathSchema.parse(`${ROOT}/slices.md`);
    if (kept !== null) fake.json.files.set(slices, kept);
    const { code, printed } = await cli(fake, "facts", "import", "facts.zip", "--root", ROOT);
    expect([code, printed.at(-1)]).toEqual([
      0,
      `dalbo: the JSON store in ${ROOT}/store, its pages written: ${pages}`,
    ]);
    expect([fake.layout.imported, rootWritten(fake)]).toEqual([["begun", ...made, "done"], ROOT]);
    expect(fake.json.files.get(slices)).toContain(kept ?? "slice-001");
    const left = [...fake.json.files.keys()].filter((at) => at.includes("importing/json/store"));
    expect(left).toEqual([]);
  });

  it("is refused, IMPORT_NOT_EMPTY, at a root holding a store/ already, nothing built", async () => {
    const fake = await importOn("jsonl-fs", {
      files: { ...workspaceFiles(), [`${ROOT}/store/x`]: "" },
    });
    const { code, printed } = await cli(fake, "facts", "import", "facts.zip", "--root", ROOT);
    expect([code, printed[0]]).toEqual([
      2,
      `dalbo: IMPORT_NOT_EMPTY: ${ROOT}/store is there already: the JSON store's\n  import builds a new store only: name a root with no store/ in it, with --root`,
    ]);
    expect(fake.layout).toMatchObject({ imported: [], written: [] });
  });

  it.each([
    ["jsonl-fs", [], "ROOT_REQUIRED"],
    ["sqlite", ["--root", ROOT], "VALUE_INVALID"],
  ])("refuses %s given %o by init's rules, %s, nothing built", async (store, given, why) => {
    const fake = await importOn(store);
    const { code, printed } = await cli(fake, "facts", "import", "facts.zip", ...given);
    expect([code, printed[0]?.split(":")[1]?.trim()]).toEqual([2, why]);
    expect(fake.layout).toMatchObject({ imported: [], written: [] });
  });
});
