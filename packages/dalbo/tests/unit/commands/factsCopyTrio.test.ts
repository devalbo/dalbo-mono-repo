import { describe, expect, it } from "vitest";
import { withStoreAdded } from "../../../src/facts/layout/config.ts";
import { readConfig } from "../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../src/facts/layout/version.ts";
import type { HeldStore } from "../../../src/facts/storeWhere.ts";
import { JSON_STORE_FILES } from "../../../src/facts/storeWhere.ts";
import type { DalboFacts, FactOf } from "../../../src/facts/schema.ts";
import { type Agent, agentSchema } from "../../../src/facts/sliceSchema.ts";
import { jsonPathSchema } from "../../../src/facts/json/fileOps.ts";
import { storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { cli } from "../../helpers/cli.ts";
import {
  type Fake,
  fakeContext,
  type FakeOptions,
  workspaceFiles,
} from "../../helpers/fakeContext.ts";
import { FAKE_REPO, SET_UP } from "../../helpers/fakeLayout.ts";
import { idOf } from "../../helpers/idOf.ts";
import { JSON_ROOT } from "../../helpers/jsonStores.ts";
import { sliceAddedFact, stateSetFact } from "../../helpers/sliceFacts.ts";
import { configOf } from "../../helpers/storeConfigs.ts";

/** `dalbo facts copy` over three stores, and a JSON store added by hand (slice-003a3, Designs 5 and 6). */

const ME = agentSchema.parse("devalbo");
const OTHER = agentSchema.parse("cl-albo1");
const STORE = `${JSON_ROOT}/${JSON_STORE_FILES.store}`;
const COPY = ["facts", "copy"] as const;
const LOCK_FOLDER = storeFolderSchema.parse("/home/me/.local/share/dalbo/0123456789ab");

/** The pair's config with the JSON store's entry added, as Design 6's words have a person do it. */
const added = (to: "sqlite" | "evolu" | "parity"): StoreSeen["config"] => {
  const [entry] = configOf("jsonl-fs", FAKE_REPO).stores;
  if (entry === undefined) throw new Error("a config of the JSON store has its entry");
  return readConfig(JSON.stringify(withStoreAdded(configOf(to, FAKE_REPO), entry)));
};
const TRIO: StoreSeen = { ...SET_UP, config: added("parity"), "jsonl-fs": "there" };
const JUST_ADDED: StoreSeen = { ...TRIO, "jsonl-fs": "absent" };

const trio = (seen: StoreSeen = TRIO, more: FakeOptions = {}): Fake =>
  fakeContext({ files: workspaceFiles(), author: ME, seen, ...more });

/** A fact put in the stores named, as each holds it. */
const putIn = async (
  fake: Fake,
  stores: readonly HeldStore[],
  fact: FactOf<DalboFacts>,
  author: Agent,
): Promise<string> => {
  const id = idOf(fact, author);
  for (const store of stores) {
    if (store !== "jsonl-fs") fake.rows[store].set(id, { fact, author });
  }
  if (stores.includes("jsonl-fs"))
    await (await fake.json.open(author)).keep([{ id, author, fact }]);
  return id.slice(0, 8);
};

/** Every row the JSON store holds of a type: each with whose it is. */
const inJson = async (fake: Fake, type: "sliceAdded" | "sliceStateSet") =>
  (await (await fake.json.open(ME)).list(type)).map(({ id, author }) => ({ id, author }));

const FIRST = sliceAddedFact();
const SECOND = sliceAddedFact({ sliceId: "slice-002" });

describe("facts copy over the trio: what each store takes", () => {
  it.each([
    ["sqlite", ["evolu", "jsonl-fs"]],
    ["evolu", ["sqlite", "jsonl-fs"]],
    ["jsonl-fs", ["sqlite", "evolu"]],
    ["sqlite", ["jsonl-fs"]],
    ["jsonl-fs", ["evolu"]],
  ] as const)("fills %s from %j, the trio current after", async (lacking, holding) => {
    const fake = trio();
    const id = await putIn(fake, holding, FIRST, ME);
    const { code, printed } = await cli(fake, ...COPY);
    expect(code).toBe(0);
    expect(printed).toContain(`dalbo: copied sliceAdded slice-001 ${id} to ${lacking}`);
    expect((await cli(fake, ...COPY)).printed.at(-1)).toBe("dalbo: nothing to copy");
    expect((await cli(fake, "slices")).code).toBe(0);
  });

  it("gives SQLite and the JSON store another author's fact, as theirs, and leaves their Evolu's gap", async () => {
    const fake = trio();
    await putIn(fake, ["sqlite", "evolu", "jsonl-fs"], FIRST, ME);
    const id = await putIn(fake, ["sqlite"], stateSetFact(), OTHER);
    expect((await cli(fake, ...COPY)).printed).toEqual([
      `dalbo: copied sliceStateSet slice-001 ${id} to jsonl-fs`,
      `dalbo: sliceStateSet slice-001 ${id} isn't in evolu, and it's cl-albo1's\n  cl-albo1 copies it: pnpm dalbo facts copy --author cl-albo1`,
    ]);
    expect(await inJson(fake, "sliceStateSet")).toEqual([
      { id: idOf(stateSetFact(), OTHER), author: OTHER },
    ]);
    expect(fake.rows.evolu.size).toBe(1);
  });

  it("leaves a fact with no author, saying each store that won't take it", async () => {
    const fake = trio();
    fake.rows.sqlite.set(idOf(FIRST, null), { fact: FIRST, author: null });
    const { printed } = await cli(fake, ...COPY);
    expect(printed.join("\n")).toMatch(/isn't in evolu, and has no author, so no Evolu database/u);
    expect(printed.join("\n")).toMatch(
      /isn't in jsonl-fs, and has no author, so the JSON store won't/u,
    );
    expect(fake.json.files.size).toBe(0);
  });
});

describe("facts copy over the JSON store and one other", () => {
  it("copies between SQLite and the JSON store, opening no Evolu database", async () => {
    const fake = trio({ ...SET_UP, config: added("sqlite"), evolu: "absent", "jsonl-fs": "there" });
    const mine = await putIn(fake, ["sqlite"], FIRST, ME);
    const theirs = await putIn(fake, ["jsonl-fs"], SECOND, OTHER);
    expect((await cli(fake, ...COPY)).printed).toEqual([
      `dalbo: copied sliceAdded slice-002 ${theirs} to sqlite`,
      `dalbo: copied sliceAdded slice-001 ${mine} to jsonl-fs`,
    ]);
    expect(new Set(fake.opened.map(({ choice }) => choice.kind))).toEqual(
      new Set(["sqlite", "jsonl-fs"]),
    );
  });

  it("copies between Evolu and the JSON store, opening no SQLite", async () => {
    const fake = trio({ ...SET_UP, config: added("evolu"), sqlite: "absent", "jsonl-fs": "there" });
    const mine = await putIn(fake, ["jsonl-fs"], FIRST, ME);
    const theirs = await putIn(fake, ["evolu"], SECOND, OTHER);
    expect((await cli(fake, ...COPY)).printed).toEqual([
      `dalbo: copied sliceAdded slice-001 ${mine} to evolu`,
      `dalbo: copied sliceAdded slice-002 ${theirs} to jsonl-fs`,
    ]);
    expect(fake.opened.map(({ choice }) => choice.kind)).not.toContain("sqlite");
  });
});

describe("a JSON store added to the config by hand (Design 6; Done when 5)", () => {
  it("is refused by every other command as missing, naming facts copy", async () => {
    const { code, printed } = await cli(trio(JUST_ADDED), "slices");
    expect({ code, words: printed.join("\n") }).toEqual({
      code: 2,
      words: `dalbo: STORE_MISSING: store isn't in ${JSON_ROOT}, and dalbo-store.json says it was made\n  fill it from the others: pnpm dalbo facts copy`,
    });
  });

  it("is filled with every fact, each with its author, under one hold of the lock, by one write", async () => {
    const fake = trio(JUST_ADDED);
    const mine = await putIn(fake, ["sqlite", "evolu"], FIRST, ME);
    const theirs = await putIn(fake, ["sqlite", "evolu"], SECOND, OTHER);
    expect((await cli(fake, ...COPY)).printed).toEqual([
      `dalbo: made ${STORE}, filled from the others`,
      `dalbo: copied sliceAdded slice-001 ${mine} to jsonl-fs`,
      `dalbo: copied sliceAdded slice-002 ${theirs} to jsonl-fs`,
    ]);
    expect(fake.json.lock.tries()).toBe(1);
    const journals = fake.json.last().done.filter((op) => op.endsWith("journal.jsonl"));
    expect(journals.filter((op) => op.startsWith("writeWhole"))).toHaveLength(1);
    expect(await inJson(fake, "sliceAdded")).toEqual([
      { id: idOf(FIRST, ME), author: ME },
      { id: idOf(SECOND, OTHER), author: OTHER },
    ]);
    const slices = await cli(fake, "slices");
    expect(slices.code).toBe(0);
    expect(slices.printed.join("\n")).toMatch(/slice-002/u);
  });

  it("is there once copied even with no fact to fill it with", async () => {
    const fake = trio(JUST_ADDED);
    expect((await cli(fake, ...COPY)).printed).toEqual([
      `dalbo: made ${STORE}, filled from the others`,
    ]);
    expect((await cli(fake, "slices")).code).toBe(0);
  });

  it("is filled with SQLite's lost file, both from Evolu", async () => {
    const fake = trio({ ...JUST_ADDED, sqlite: "absent" });
    const id = await putIn(fake, ["evolu"], FIRST, ME);
    expect((await cli(fake, ...COPY)).printed).toEqual([
      "dalbo: made dalbo-db.sqlite again, filled from the others",
      `dalbo: made ${STORE}, filled from the others`,
      `dalbo: copied sliceAdded slice-001 ${id} to sqlite`,
      `dalbo: copied sliceAdded slice-001 ${id} to jsonl-fs`,
    ]);
  });
});

describe("facts copy and a JSON store it can't use", () => {
  it("is refused, STORE_UNREADABLE, for a log's line gone bad, nothing written", async () => {
    const fake = trio();
    await putIn(fake, ["jsonl-fs"], FIRST, ME);
    const log = [...fake.json.files.keys()][0] ?? jsonPathSchema.parse("none");
    fake.json.files.set(log, `not a fact\n${fake.json.files.get(log) ?? ""}`);
    const { code, printed } = await cli(fake, ...COPY);
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^dalbo: STORE_UNREADABLE: store\/.*, line 1: /u);
    expect(fake.rows.sqlite.size).toBe(0);
  });

  it("is refused, STORE_LOCKED, when another dalbo holds the lock past the JSON store's wait", async () => {
    const fake = trio();
    await putIn(fake, ["sqlite", "evolu"], FIRST, ME);
    await fake.json.lock.port.tryTake(LOCK_FOLDER);
    const { code, printed } = await cli(fake, ...COPY);
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^dalbo: STORE_LOCKED: /u);
    expect(fake.json.files.size).toBe(0);
  });

  it("goes on throwing what's none of these", async () => {
    const fake = trio(TRIO, { failing: "sqlite" });
    await putIn(fake, ["jsonl-fs"], FIRST, ME);
    await expect(cli(fake, ...COPY)).rejects.toThrow("disk full");
  });
});
