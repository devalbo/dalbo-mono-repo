import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import { mustBe } from "#tests/helpers/older/mustBe.ts";
import { VERSION_1 } from "../../../helpers/storeConfigs.ts";
import { importFacts } from "../../../../src/commands/store/import.ts";
import { filesOf, zipOf } from "../../../../src/facts/export/zip.ts";
import {
  type DalboFacts,
  type FactType,
  repoIdSchema,
  repoSchema,
  type SliceId,
} from "dalbo-facts";
import { setUpFor } from "../../../../src/facts/layout/setUp.ts";
import { migrationSchema } from "../../../../src/facts/layout/config.ts";
import { cli } from "../../../helpers/cli.ts";
import { exportedOf, textsOf, ZIP, zipWith } from "../../../helpers/exportZips.ts";
import { path } from "../../../helpers/fakeContext.ts";
import { jsonRootSchema } from "dalbo-store-json";
import { LOCK_FOLDER } from "dalbo-store-json/shared-test";
import { FAKE_REPO, NOTHING, SET_UP } from "../../../helpers/fakeLayout.ts";
import {
  CLANKER,
  DEVALBO,
  IN_REPO,
  IMPORT_ARGS,
  workspace,
} from "../../../helpers/sliceCommands.ts";
import { sliceAddedFact, sliceStartedOnBranchFact, stateSetFact } from "dalbo-facts/shared-test";

const FACTS = [
  { fact: sliceAddedFact(), author: DEVALBO },
  {
    fact: sliceAddedFact({ sliceId: "slice-002", atTime: "2026-12-06T00:00:00.000Z" }),
    author: CLANKER,
  },
  { fact: stateSetFact({ note: 'a note, "quoted"\nover two lines' }), author: CLANKER },
  { fact: sliceStartedOnBranchFact(), author: DEVALBO },
];

/** A fake with no store in its folder, the zip given at `ZIP`, Evolu's authors as the zip's. */
const into = (zip: Uint8Array, options: Parameters<typeof workspace>[0] = {}) => {
  const fake = workspace({ seen: NOTHING, authors: [DEVALBO, CLANKER], ...options });
  fake.bytes.set(ZIP, zip);
  return fake;
};

/** A row as far as it's looked at: not every kind of fact is of a slice. */
interface Kept {
  readonly fact: { readonly type: FactType<DalboFacts>; readonly sliceId?: SliceId | null };
  readonly author: unknown;
}

/** Each row a store holds: its type, its slice, its author. */
const held = (rows: ReadonlyMap<unknown, Kept>) =>
  [...rows.values()]
    .map(({ fact, author }) => `${fact.type} ${fact.sliceId} ${String(author)}`)
    .toSorted();

const WANTED = FACTS.map(({ fact, author }) => `${fact.type} ${fact.sliceId} ${author}`).toSorted();

describe("facts import (slice-003a2d, Designs 3 to 5)", () => {
  it.each(["sqlite", "evolu", "parity"] as const)(
    "builds %s from the zip, each author's rows theirs, checks it, then writes its config",
    async (store) => {
      const fake = into(await exportedOf(FACTS), { store });
      const done = await cli(fake, "facts", "import", "facts.zip");
      expect(done).toEqual({
        code: 0,
        printed: [
          `dalbo: imported 2 sliceAdded, 1 sliceStateSet, 1 sliceStartedOnBranch into /home/me/.local/share/dalbo/0123456789ab, as ${store}, for devalbo, clanker-d-albo-1`,
          "dalbo: checked: the store exports as the zip",
        ],
      });
      const made = store === "parity" ? ["made sqlite", "made evolu"] : [`made ${store}`];
      expect(fake.layout.imported).toEqual(["begun", ...made, "done"]);
      expect(fake.layout.written).toEqual([
        setUpFor([], { store }, fake.ctx.facts.known, {
          id: repoIdSchema.parse(FAKE_REPO.id),
          name: repoSchema.parse(FAKE_REPO.name),
        }).config,
      ]);
      const wrote = fake.opened.filter(({ choice }) => choice.kind !== "reader");
      expect(new Set(wrote.map(({ choice }) => choice.author))).toEqual(
        new Set([DEVALBO, CLANKER]),
      );
      if (store !== "evolu") expect(held(fake.rows.sqlite)).toEqual(WANTED);
      if (store !== "sqlite") expect(held(fake.rows.evolu)).toEqual(WANTED);
    },
  );

  it("builds an empty store from a zip with no rows, for no one", async () => {
    const fake = into(await exportedOf([]), { store: "sqlite" });
    const done = await cli(fake, "facts", "import", "facts.zip");
    expect(done.printed[0]).toBe(
      "dalbo: imported no rows into /home/me/.local/share/dalbo/0123456789ab, as sqlite, for no one's",
    );
    expect(fake.layout.imported).toEqual(["begun", "made sqlite", "done"]);
  });
});

/** A refusal: exit 2, no config written, and what it printed. */
const refusal = async (fake: ReturnType<typeof into>) => {
  const done = await cli(fake, "facts", "import", "facts.zip");
  expect(done.code).toBe(2);
  expect(fake.layout.written).toEqual([]);
  return done.printed.join("\n");
};

describe("facts import, refused", () => {
  it("is refused, IMPORT_NOT_EMPTY, in a folder holding a store, saying what's there", async () => {
    const fake = into(await exportedOf(FACTS), { seen: SET_UP });
    expect(await refusal(fake)).toBe(
      "dalbo: IMPORT_NOT_EMPTY: /home/me/.local/share/dalbo/0123456789ab holds a store already: a config, dalbo-db.sqlite, dalbo-db-evolu\n  import builds a new store only: name a folder with none in it, with DALBO_STORE_DIR",
    );
    expect(fake.layout.imported).toEqual([]);
  });

  it("is refused when a store was made there while it waited for the lock", async () => {
    const fake = into(await exportedOf(FACTS), {
      underLock: (layout) => {
        layout.seen = { ...NOTHING, evolu: "there" };
      },
    });
    expect(await refusal(fake)).toContain("holds a store already: dalbo-db-evolu\n");
    expect(fake.layout.imported).toEqual([]);
  });

  it("is refused, STORE_LOCKED, while another dalbo holds the folder", async () => {
    const fake = into(await exportedOf(FACTS), { locked: true });
    expect(await refusal(fake)).toMatch(/^dalbo: STORE_LOCKED: /u);
  });
});

/** What every IMPORT_INVALID says to do, its second line. */
const INVALID_TODO =
  "\n  import takes a zip as facts export wrote it, by this dalbo: name another, or export the store again";

describe("facts import, refused for its zip", () => {
  it("is refused, IMPORT_INVALID, for a zip that isn't there", async () => {
    const fake = into(await exportedOf(FACTS));
    fake.bytes.delete(ZIP);
    expect(await refusal(fake)).toBe(
      `dalbo: IMPORT_INVALID: ${ZIP} can't be imported: it isn't there${INVALID_TODO}`,
    );
  });
});

describe("facts import, refused for what its zip holds", () => {
  it("is refused for a file whose hash isn't its manifest's", async () => {
    const zip = await exportedOf(FACTS);
    // A slice's name changed, its manifest kept as it was: a zip whole, and not the one named.
    const read = filesOf(zip);
    const files = read.is === "read" ? read.files : [];
    const changed = zipOf(
      files.map(({ name, bytes }) =>
        name === "sliceAdded.csv"
          ? {
              name,
              bytes: new TextEncoder().encode(
                new TextDecoder().decode(bytes).replace("promote", "Promote"),
              ),
            }
          : { name, bytes },
      ),
    );
    expect(await refusal(into(changed))).toMatch(
      /can't be imported: sliceAdded\.csv isn't the one its manifest names\n {2}import takes a zip/u,
    );
  });

  it("is refused for a zip from a dalbo this one doesn't know", async () => {
    const version = migrationSchema.parse({ name: "20991231000000_later", hash: "0".repeat(64) });
    const zip = await zipWith(textsOf(await exportedOf(FACTS)), { version });
    expect(await refusal(into(zip))).toMatch(
      /can't be imported: it's from a dalbo this one doesn't know: 20991231000000_later\n {2}import takes a zip/u,
    );
  });

  it("is refused, IMPORT_OLDER, for a zip an older dalbo wrote, naming its migration (V31)", async () => {
    const version = mustBe(VERSION_1.at(3), shownWords("fourth migration"));
    const zip = await zipWith(textsOf(await exportedOf(FACTS)), { version });
    expect(await refusal(into(zip))).toBe(
      `dalbo: IMPORT_OLDER: ${ZIP} was exported by an older dalbo, at ${version.name}\n  import it with a dalbo at that version, then bring the store up: pnpm dalbo facts migrate`,
    );
  });

  it("is refused for a kind's rows dalbo couldn't take", async () => {
    const texts = textsOf(await exportedOf(FACTS));
    const zip = await zipWith({ ...texts, "sliceAdded.csv": "id\r\n" });
    expect(await refusal(into(zip))).toMatch(
      /can't be imported: sliceAdded\.csv: its columns aren't /u,
    );
  });
});

describe("facts import, refused for another repo's zip", () => {
  it("is refused, IMPORT_WRONG_REPO, for another repo's zip", async () => {
    const repo = { id: "fedcba987654", name: "other-repo" };
    const zip = await zipWith(textsOf(await exportedOf(FACTS)), { repo });
    expect(await refusal(into(zip))).toBe(
      `dalbo: IMPORT_WRONG_REPO: ${ZIP} is other-repo's store, fedcba987654, and this repo is 0123456789ab\n  import it in its own repo`,
    );
  });

  it("takes a zip with no repo id, or into a test's folder, as this repo's", async () => {
    const repo = { id: null, name: "dalbo-mono-repo" };
    const zip = await zipWith(textsOf(await exportedOf(FACTS)), { repo });
    expect((await cli(into(zip), "facts", "import", "facts.zip")).code).toBe(0);
    const other = await zipWith(textsOf(await exportedOf(FACTS)), {
      repo: { id: "fedcba987654", name: "other-repo" },
    });
    const fake = into(other, { testStoreDir: "/scratch/store" });
    expect((await cli(fake, "facts", "import", "facts.zip")).code).toBe(0);
    expect(fake.layout.written[0]?.repo).toBeNull();
  });

  it("is refused by its author", async () => {
    const fake = into(await exportedOf(FACTS), { author: undefined });
    expect(await refusal(fake)).toMatch(/^dalbo: AUTHOR_REQUIRED: /u);
  });

  it("reads DALBO_STORE as the store to build, there being no config to name it (slice-003a3)", async () => {
    const fake = into(await exportedOf(FACTS), { store: "main" });
    expect(await refusal(fake)).toBe(
      "dalbo: VALUE_INVALID: DALBO_STORE: main can't be read as STORE\n  give jsonl-fs, sqlite, evolu, parity, or trio, or leave it unset for parity",
    );
  });
});

describe("facts import's check (Design 5)", () => {
  it("is refused, IMPORT_CHECK_FAILED, when what it built doesn't export as the zip, keeping none", async () => {
    const texts = textsOf(await exportedOf(FACTS));
    const slices = texts["sliceAdded.csv"] ?? "";
    // Its rows in another order than export writes them: the store keeps them, and exports them in its own.
    const [columns = "", first = "", second = "", ...rest] = slices.split("\r\n");
    const swapped = [columns, second, first, ...rest].join("\r\n");
    const fake = into(await zipWith({ ...texts, "sliceAdded.csv": swapped }), { store: "sqlite" });
    expect(await refusal(fake)).toBe(
      `dalbo: IMPORT_CHECK_FAILED: the store built from ${ZIP} doesn't export as it: sqlite's sliceAdded.csv differs\n  nothing was kept: its rows aren't as dalbo writes them`,
    );
    expect(fake.layout.imported).toEqual(["begun", "made sqlite", "dropped"]);
  });

  it("is refused when the JSON store built doesn't export as the zip, its root left (item 166)", async () => {
    const fake = into(await exportedOf(FACTS), { store: "jsonl-fs" });
    const built = jsonRootSchema.parse(
      "/home/me/.local/share/dalbo/0123456789ab/dalbo-store-importing/json",
    );
    const extra = sliceAddedFact({ sliceId: "slice-009" });
    await (
      await fake.json.open(DEVALBO, { at: { root: built, lockFolder: LOCK_FOLDER } })
    ).write([extra]);
    const { printed } = await cli(fake, "facts", "import", "facts.zip", "--root", "/records");
    expect(printed[0]).toContain("jsonl-fs's sliceAdded.csv differs");
    expect([...fake.json.files.keys()].filter((at) => at.startsWith("/records/"))).toEqual([]);
  });

  it("is refused when Evolu's authors together don't hold what was written", async () => {
    const fake = into(await exportedOf(FACTS), { store: "evolu", authors: [] });
    expect(await refusal(fake)).toContain("evolu's sliceAdded.csv differs");
    expect(fake.layout.imported.at(-1)).toBe("dropped");
  });

  it("drops what it built when a write fails, and says why", async () => {
    const fake = into(await exportedOf(FACTS), { store: "sqlite", failing: "sqlite" });
    await expect(importFacts(fake.ctx, IN_REPO, IMPORT_ARGS, path(ZIP))).rejects.toThrow(
      "disk full",
    );
    expect(fake.layout.imported).toEqual(["begun", "made sqlite", "dropped"]);
    expect(fake.layout.written).toEqual([]);
  });
});

/** This dalbo's versions as a fake knows them: version 1's, the one before slice-012c's, then its. */
