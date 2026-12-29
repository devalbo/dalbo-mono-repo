import { describe, expect, it, vi } from "vitest";
import { withStoreAdded } from "#tests/helpers/across/storeAdded.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import {
  type HeldStore,
  JSON_STORE_FILES,
  JSONL_FS,
  storeFolderSchema,
  type DalboFacts,
  type FactOf,
  type Agent,
  agentSchema,
} from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import {
  type Fake,
  fakeContext,
  type FakeOptions,
  workspaceFiles,
} from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO, SET_UP } from "#tests/helpers/fakeLayout.ts";
import { idOf, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import { configOf } from "#tests/helpers/storeConfigs.ts";

/** `dalbo facts copy` over three stores, and a JSON store added by hand (slice-003a3, Designs 5 and 6). */

const ME = agentSchema.parse("devalbo");
const OTHER = agentSchema.parse("cl-albo1");
const STORE = `${JSON_ROOT}/${JSON_STORE_FILES.store}`;
const LOCK_FOLDER = storeFolderSchema.parse("/home/me/.local/share/dalbo/0123456789ab");

type StoreSeen = NonNullable<FakeOptions["seen"]>;

/** The pair's config with the JSON store's entry added, as Design 6's words have a person do it. */
const added = (to: "sqlite" | "evolu" | "parity"): StoreSeen["config"] => {
  const [entry] = configOf(JSONL_FS, FAKE_REPO).stores;
  if (entry === undefined) throw new Error("a config of the JSON store has its entry");
  const config = withStoreAdded(configOf(to, FAKE_REPO), entry);
  return readConfig(JSON.stringify(config));
};
const TRIO: StoreSeen = { ...SET_UP, config: added("parity"), [JSONL_FS]: "there" };
const JUST_ADDED: StoreSeen = { ...TRIO, [JSONL_FS]: "absent" };

const trioWith = (seen: StoreSeen, more: FakeOptions): Fake =>
  fakeContext({ files: workspaceFiles(), author: ME, seen, ...more });
const trio = (seen: StoreSeen): Fake => trioWith(seen, {});

const copy = (fake: Fake) => cli(fake, "facts", "copy");

/** A fact put in the stores named, as each holds it. */
const putIn = async (
  fake: Fake,
  stores: readonly HeldStore[],
  fact: FactOf<DalboFacts>,
  author: Agent,
) => {
  const id = idOf(fact, author);
  for (const store of stores) {
    if (store !== JSONL_FS) fake.rows[store].set(id, { fact, author });
  }
  if (stores.includes(JSONL_FS)) await (await fake.json.open(author)).keep([{ id, author, fact }]);
  return id.slice(0, 8);
};

/** Every row the JSON store holds of a type: each with whose it is. */
const inJson = async (fake: Fake, type: "sliceAdded" | "sliceStateSet") =>
  (await (await fake.json.open(ME)).list(type)).map(({ id, author }) => ({ id, author }));

const FIRST = sliceAddedFact();
const SECOND = sliceAddedFact({ sliceId: "slice-002" });

describe("facts copy over the trio: what each store takes", () => {
  it.each<readonly [HeldStore, readonly HeldStore[]]>([
    ["sqlite", ["evolu", JSONL_FS]],
    ["evolu", ["sqlite", JSONL_FS]],
    [JSONL_FS, ["sqlite", "evolu"]],
    ["sqlite", [JSONL_FS]],
    [JSONL_FS, ["evolu"]],
  ])("fills %s from %j, the trio current after", async (lacking, holding) => {
    // Arrange
    const fake = trio(TRIO);
    const id = await putIn(fake, holding, FIRST, ME);

    // Act
    const { code, printed } = await copy(fake);

    // Assert
    expect(code).toBe(0);
    expect(printed).toContain(`dalbo: copied sliceAdded slice-001 ${id} to ${lacking}`);

    // Act, Assert
    expect((await copy(fake)).printed.at(-1)).toBe("dalbo: nothing to copy");
    expect((await cli(fake, "slices")).code).toBe(0);
  });

  it("gives SQLite and the JSON store another author's fact, as theirs, and leaves their Evolu's gap", async () => {
    // Arrange
    const fake = trio(TRIO);
    await putIn(fake, ["sqlite", "evolu", JSONL_FS], FIRST, ME);
    const id = await putIn(fake, ["sqlite"], stateSetFact(), OTHER);

    // Act, Assert
    expect((await copy(fake)).printed).toEqual([
      `dalbo: copied sliceStateSet slice-001 ${id} to jsonl-fs`,
      `dalbo: sliceStateSet slice-001 ${id} isn't in evolu, and it's cl-albo1's\n  cl-albo1 copies it: pnpm dalbo facts copy --author cl-albo1`,
    ]);
    expect(await inJson(fake, "sliceStateSet")).toEqual([
      { id: idOf(stateSetFact(), OTHER), author: OTHER },
    ]);
    expect(fake.rows.evolu.size).toBe(1);
  });
});

describe("facts copy over the trio: what no store takes", () => {
  it("leaves a fact with no author, saying each store that won't take it", async () => {
    // Arrange
    const fake = trio(TRIO);
    fake.rows.sqlite.set(idOf(FIRST, null), { fact: FIRST, author: null });

    // Act
    const { printed } = await copy(fake);

    // Assert
    expect(printed.join("\n")).toMatch(/isn't in evolu, and has no author, so no Evolu database/u);
    expect(printed.join("\n")).toMatch(
      /isn't in jsonl-fs, and has no author, so the JSON store won't/u,
    );
    expect(fake.json.files.size).toBe(0);
  });
});

describe("facts copy over the JSON store and one other", () => {
  it("copies between SQLite and the JSON store, opening no Evolu database", async () => {
    // Arrange
    const fake = trio({ ...SET_UP, config: added("sqlite"), evolu: "absent", [JSONL_FS]: "there" });
    const mine = await putIn(fake, ["sqlite"], FIRST, ME);
    const theirs = await putIn(fake, [JSONL_FS], SECOND, OTHER);

    // Act, Assert
    expect((await copy(fake)).printed).toEqual([
      `dalbo: copied sliceAdded slice-002 ${theirs} to sqlite`,
      `dalbo: copied sliceAdded slice-001 ${mine} to jsonl-fs`,
    ]);
    expect(new Set(fake.opened.map(({ choice }) => choice.kind))).toEqual(
      new Set(["sqlite", JSONL_FS]),
    );
  });

  it("copies between Evolu and the JSON store, opening no SQLite", async () => {
    // Arrange
    const fake = trio({ ...SET_UP, config: added("evolu"), sqlite: "absent", [JSONL_FS]: "there" });
    const mine = await putIn(fake, [JSONL_FS], FIRST, ME);
    const theirs = await putIn(fake, ["evolu"], SECOND, OTHER);

    // Act, Assert
    expect((await copy(fake)).printed).toEqual([
      `dalbo: copied sliceAdded slice-001 ${mine} to evolu`,
      `dalbo: copied sliceAdded slice-002 ${theirs} to jsonl-fs`,
    ]);
    expect(fake.opened.map(({ choice }) => choice.kind)).not.toContain("sqlite");
  });
});

describe("a JSON store added to the config by hand (Design 6; Done when 5)", () => {
  it("is refused by every other command as missing, naming facts copy", async () => {
    // Act
    const { code, printed } = await cli(trio(JUST_ADDED), "slices");

    // Assert
    expect({ code, words: printed.join("\n") }).toEqual({
      code: 2,
      words: `dalbo: STORE_MISSING: store isn't in ${JSON_ROOT}, and dalbo-store.json says it was made\n  fill it from the others: pnpm dalbo facts copy`,
    });
  });

  it("is filled with every fact, each with its author, under one hold of the lock, by one write, its pages under another", async () => {
    // Arrange
    const fake = trio(JUST_ADDED);
    const mine = await putIn(fake, ["sqlite", "evolu"], FIRST, ME);
    const theirs = await putIn(fake, ["sqlite", "evolu"], SECOND, OTHER);
    const written = vi.spyOn(fake.json.files, "set");

    // Act, Assert
    expect((await copy(fake)).printed).toEqual([
      `dalbo: made ${STORE}, filled from the others`,
      `dalbo: copied sliceAdded slice-001 ${mine} to jsonl-fs`,
      `dalbo: copied sliceAdded slice-002 ${theirs} to jsonl-fs`,
    ]);

    // Assert
    // Once to write them, and once to read what their pages are made from.
    const journals = written.mock.calls.filter(([path]) => path.endsWith("journal.jsonl"));
    expect([fake.json.lock.tries(), journals.length]).toStrictEqual([2, 1]);
    expect(await inJson(fake, "sliceAdded")).toEqual([
      { id: idOf(FIRST, ME), author: ME },
      { id: idOf(SECOND, OTHER), author: OTHER },
    ]);

    // Act
    const slices = await cli(fake, "slices");

    // Assert
    expect(slices.code).toBe(0);
    expect(slices.printed.join("\n")).toMatch(/slice-002/u);
  });
});

describe("a JSON store added by hand, with no fact to fill it or a lost file beside it", () => {
  it("is there once copied even with no fact to fill it with", async () => {
    // Arrange
    const fake = trio(JUST_ADDED);

    // Act, Assert
    expect((await copy(fake)).printed).toEqual([`dalbo: made ${STORE}, filled from the others`]);
    expect((await cli(fake, "slices")).code).toBe(0);
  });

  it("is filled with SQLite's lost file, both from Evolu", async () => {
    // Arrange
    const fake = trio({ ...JUST_ADDED, sqlite: "absent" });
    const id = await putIn(fake, ["evolu"], FIRST, ME);

    // Act, Assert
    expect((await copy(fake)).printed).toEqual([
      "dalbo: made dalbo-db.sqlite again, filled from the others",
      `dalbo: made ${STORE}, filled from the others`,
      `dalbo: copied sliceAdded slice-001 ${id} to sqlite`,
      `dalbo: copied sliceAdded slice-001 ${id} to jsonl-fs`,
    ]);
  });
});

/** Each log the JSON store has, a line that isn't a fact put first. */
const spoilt = ({ json: { files } }: Fake) => {
  for (const [log, text] of files) files.set(log, `not a fact\n${text}`);
};

describe("facts copy and a JSON store it can't use", () => {
  it("is refused, STORE_UNREADABLE, for a log's line gone bad, nothing written", async () => {
    // Arrange
    const fake = trio(TRIO);
    await putIn(fake, [JSONL_FS], FIRST, ME);
    spoilt(fake);

    // Act
    const { code, printed } = await copy(fake);

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^dalbo: STORE_UNREADABLE: store\/.*, line 1: /u);
    expect(fake.rows.sqlite.size).toBe(0);
  });

  it("is refused, STORE_LOCKED, when another dalbo holds the lock past the JSON store's wait", async () => {
    // Arrange
    const fake = trio(TRIO);
    await putIn(fake, ["sqlite", "evolu"], FIRST, ME);
    await fake.json.lock.port.tryTake(LOCK_FOLDER);

    // Act
    const { code, printed } = await copy(fake);

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^dalbo: STORE_LOCKED: /u);
    expect(fake.json.files.size).toBe(0);
  });

  it("says a store that won't take them, as a write is, and not as a bare error", async () => {
    // Arrange
    const fake = trioWith(TRIO, { failing: "sqlite" });
    await putIn(fake, [JSONL_FS], FIRST, ME);

    // Act
    const { code, printed } = await copy(fake);

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(
      /^dalbo: STORE_WRITE_FAILED: sqlite didn't take them \(disk full\)\n {2}nothing was kept: /u,
    );
  });
});
