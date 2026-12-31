import { describe, expect, it } from "vitest";
import { readConfig } from "#src/facts/layout/configRead.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import { JSONL_FS, storeFolderSchema } from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import { jsonPathSchema } from "dalbo-store-json";
import { FAKE_REPO, SET_UP } from "#tests/helpers/fakeLayout.ts";
import { configOf, newest } from "#tests/helpers/storeConfigs.ts";
import { FOLDER, fakeOn, setUpAs, saidWith, said } from "#tests/unit/commands/store/judged/said.ts";

const TRIO: StoreSeen = { ...SET_UP, config: setUpAs("trio"), [JSONL_FS]: "there" };

describe("DALBO_STORE, an id of the config (V20, V43)", () => {
  it("unset, opens the parity entry, or the one store", async () => {
    // Act, Assert
    const outcome = await said(SET_UP);
    expect(outcome.fake.opened.map((o) => o.choice.kind)).toStrictEqual(["sqlite", "evolu"]);

    // Act
    const one = await said({ ...SET_UP, config: setUpAs("evolu"), sqlite: "absent" });

    // Assert
    expect(one.fake.opened.map((o) => o.choice.kind)).toStrictEqual(["evolu"]);
  });

  it("set, opens the store it names, and refuses one the config doesn't have, naming its ids", async () => {
    // Act
    const alone = await saidWith(SET_UP, { store: "sqlite" });

    // Assert
    expect(alone.fake.opened.map((o) => o.choice.kind)).toStrictEqual(["sqlite"]);

    // Act
    const refused = await saidWith(
      { ...SET_UP, config: setUpAs("sqlite"), evolu: "absent" },
      { store: "evolu" },
    );

    // Assert
    expect(refused.words).toMatch(
      /VALUE_INVALID: DALBO_STORE: evolu isn't a store .* names\n.*give sqlite, or leave it unset/u,
    );
    expect(refused.fake.opened).toStrictEqual([]);
  });
});

describe("DALBO_STORE naming the JSON store, or any id (slice-003a3, part 4; V20)", () => {
  it("opens the JSON store at the root its entry names, under the store folder's lock", async () => {
    // Act
    const { fake, code } = await saidWith(TRIO, { store: JSONL_FS });

    // Assert
    expect(code).toBe(0);
    expect(fake.opened.map((o) => [o.folder, o.choice.kind])).toStrictEqual([[FOLDER, JSONL_FS]]);
  });

  it("opens a store by an id that isn't its type, and refuses a type that's no id there", async () => {
    // Arrange
    const raw = configOf("parity", FAKE_REPO, newest);
    const renamed = JSON.stringify(raw).replaceAll('"sqlite","type"', '"main","type"');
    const ids = readConfig(renamed.replace('"stores":["sqlite"', '"stores":["main"'));

    // Act
    const main = await saidWith({ ...SET_UP, config: ids }, { store: "main" });

    // Assert
    expect(main.fake.opened.map((o) => o.choice.kind)).toStrictEqual(["sqlite"]);

    // Act, Assert
    const named = await saidWith({ ...SET_UP, config: ids }, { store: "sqlite" });
    expect(named.words).toMatch(
      /VALUE_INVALID: DALBO_STORE: sqlite isn't a store .* names\n.*give main, evolu, parity/u,
    );
  });
});

describe("the trio with a store missing (slice-003a3, part 4)", () => {
  it("refuses the trio with its JSON store missing, in the others' words, naming its root and facts copy", async () => {
    // Act
    const { words, fake } = await said({ ...TRIO, [JSONL_FS]: "absent" });

    // Assert
    expect(words).toBe(
      "dalbo: STORE_MISSING: store isn't in /records/docs/dalbo/system-of-record, and dalbo-store.json says it was made\n  fill it from the others: pnpm dalbo facts copy",
    );
    expect(fake.opened).toStrictEqual([]);
  });

  it("names the JSON store's root beside a store lost from the store folder", async () => {
    // Act
    const { words } = await said({ ...TRIO, evolu: "absent", [JSONL_FS]: "absent" });

    // Assert
    expect(words).toMatch(
      /^dalbo: STORE_MISSING: dalbo-db-evolu isn't in .*, and dalbo-store.json says it was made; store isn't in \/records\/docs\/dalbo\/system-of-record, and dalbo-store.json says it was made\n/u,
    );
  });
});

describe("the JSON store refusing a command (slice-003a3, Design 3, amended)", () => {
  const LOG = jsonPathSchema.parse(
    "/records/docs/dalbo/system-of-record/store/slices/slice-001/slice.log.jsonl",
  );
  it("refuses a line before the last that isn't a fact, naming it and what to do", async () => {
    // Arrange
    const fake = fakeOn(TRIO, { store: JSONL_FS });
    fake.json.files.set(LOG, 'not json\n{"type":"sliceAdded"}\n');

    // Act
    const ran = await cli(fake, "slices");

    // Assert
    const [first, ...todo] = ran.printed.join("\n").split("\n");
    expect([ran.code, first]).toStrictEqual([
      2,
      expect.stringMatching(
        /^dalbo: STORE_UNREADABLE: store\/slices\/slice-001\/slice.log.jsonl, line 1: not JSON: /u,
      ),
    ]);
    expect(todo).toStrictEqual([
      "  put the line back from git, in /records/docs/dalbo/system-of-record: git log -p -- store/slices/slice-001/slice.log.jsonl",
      "  or move /records/docs/dalbo/system-of-record/store aside and fill it from the others: pnpm dalbo facts copy",
    ]);
  });

  it("refuses a write while another holds the store folder's lock past the wait", async () => {
    // Arrange
    const fake = fakeOn(TRIO, { store: JSONL_FS });
    await fake.json.lock.port.tryTake(storeFolderSchema.parse(FOLDER));

    // Act
    const ran = await cli(fake, "slice", "add", "--name", "one");

    // Assert
    expect([ran.code, ran.printed.join("\n")]).toStrictEqual([
      2,
      `dalbo: STORE_LOCKED: another dalbo has been using the store at ${FOLDER} for more than 10 s\n  who had it: a dalbo that left no note\n  run this again once it's done`,
    ]);
  });
});
