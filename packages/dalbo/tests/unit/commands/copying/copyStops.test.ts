import { type ShownWords, shownWords } from "dalbo-brands";
import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { copyReached, stoppingAt } from "#src/commands/copying/stopped.ts";
import { StoreMovedOn } from "#src/commands/store/judged.ts";
import type { Writing } from "#src/recording/trouble/storeFault.contract.ts";
import type { Fake, FakeOptions } from "#tests/helpers/fakeContext.ts";
import { TRIO_SEEN } from "#tests/helpers/sets/trio.ts";
import { copyTold, eachLacking, whole, wroteAs } from "./lacking.ts";

/** `facts copy` where a store won't take what it lacks: which stores had theirs, and what running it again does (slice-033d2, Design 2). */

/** What each store's fault is made by, on a fake. */
interface Stop {
  readonly at: HeldStore;
  readonly options: FakeOptions;
  readonly begin: (fake: Fake) => void;
  readonly mend: (fake: Fake) => void;
  readonly said: ShownWords;
  readonly writing: Writing;
  readonly after: readonly HeldStore[];
}

const nothing = () => {};
const STOPS: readonly Stop[] = [
  {
    at: "sqlite",
    options: { failing: "sqlite", failTimes: 1 },
    begin: nothing,
    mend: nothing,
    said: shownWords("nothing was kept"),
    writing: wroteAs("not-kept", "not-kept", "not-kept"),
    after: [],
  },
  {
    at: "evolu",
    options: { failing: "evolu", failTimes: 1 },
    begin: nothing,
    mend: nothing,
    said: shownWords(
      "kept in sqlite, and not in evolu, which lacked 1 of them, and jsonl-fs, which lacked 1 of them",
    ),
    writing: wroteAs("kept", "not-kept", "not-kept"),
    after: ["sqlite"],
  },
  {
    at: JSONL_FS,
    options: {},
    begin: (fake) => {
      fake.json.refusing.add("sliceAdded");
    },
    mend: (fake) => {
      fake.json.refusing.clear();
    },
    said: shownWords("kept in sqlite and evolu, and not in jsonl-fs, which lacked 1 of them"),
    writing: wroteAs("kept", "kept", "not-kept"),
    after: ["sqlite", "evolu"],
  },
];

describe("facts copy, one store refusing what it lacks", () => {
  it.each(STOPS)("says which had theirs, $at refusing", async (stop) => {
    // Arrange
    const fake = await eachLacking(stop.options);
    stop.begin(fake);

    // Act
    const { code, words, told } = await copyTold(fake);
    const after = await whole(fake);

    // Assert
    expect(code).toBe(2);
    expect(words).toMatch(
      new RegExp(`^dalbo: STORE_WRITE_FAILED: ${stop.at} didn't take them`, "u"),
    );
    expect(words).toContain(
      `${stop.said}: put that right, then run it again, and it goes on from there: pnpm dalbo facts copy`,
    );
    expect(told).toMatchObject([
      { code: "STORE_WRITE_FAILED", stores: [stop.at], writing: stop.writing },
    ]);
    expect(after).toStrictEqual(stop.after);
  });

  it.each(STOPS)("is ended by running it again, $at mended", async (stop) => {
    // Arrange
    const fake = await eachLacking(stop.options);
    stop.begin(fake);
    await copyTold(fake);
    stop.mend(fake);

    // Act
    const { code } = await copyTold(fake);

    // Assert
    expect(code).toBe(0);
    const after = await whole(fake);
    expect(after).toStrictEqual(["sqlite", "evolu", JSONL_FS]);
  });
});

describe("facts copy, a lost SQLite file that can't be put in its place", () => {
  it("is refused, naming the others alone as having theirs", async () => {
    // Arrange
    const fake = await eachLacking({ seen: { ...TRIO_SEEN, sqlite: "absent" } });
    fake.rows.sqlite.clear();
    const { facts } = fake.ctx;
    const fillSqlite: typeof facts.fillSqlite = async (folder, runner) => {
      const fill = await facts.fillSqlite(folder, runner);
      return { ...fill, done: () => Promise.reject(new Error("disk full")) };
    };

    // Act
    const ctx = { ...fake.ctx, facts: { ...facts, fillSqlite } };
    const { words } = await copyTold({ ...fake, ctx });

    // Assert
    expect(words).toMatch(/^dalbo: STORE_WRITE_FAILED: sqlite didn't take them \(disk full\)/u);
    expect(words).toContain("kept in evolu and jsonl-fs, and not in sqlite: put that right");
  });
});

describe("facts copy, a lost SQLite file still where it's filled, and the JSON store refusing", () => {
  it("says SQLite has nothing yet, though its file had them", async () => {
    // Arrange
    const fake = await eachLacking({ seen: { ...TRIO_SEEN, sqlite: "absent" } });
    fake.rows.sqlite.clear();
    fake.json.refusing.add("sliceAdded");

    // Act
    const { told, words } = await copyTold(fake);

    // Assert
    expect(fake.layout.filled).toStrictEqual(["begun"]);
    expect(told).toMatchObject([
      {
        stores: [JSONL_FS],
        writing: {
          rows: [{ type: "sliceAdded", many: 2 }],
          stores: [
            { store: "sqlite", lacked: 2, has: "not-kept" },
            { store: "evolu", lacked: 1, has: "kept" },
            { store: JSONL_FS, lacked: 1, has: "not-kept" },
          ],
        },
      },
    ]);
    expect(words).toContain(
      "kept in evolu, and not in sqlite, and jsonl-fs, which lacked 1 of them: put that right",
    );
  });
});

describe("facts copy, a lost SQLite file in its place, and the JSON store's folder that can't be made", () => {
  it("says SQLite has its rows, now it's in its place", async () => {
    // Arrange
    const seen: FakeOptions["seen"] = { ...TRIO_SEEN, sqlite: "absent", [JSONL_FS]: "absent" };
    const fake = await eachLacking({ seen, rootRefused: true });

    // Act
    const { told } = await copyTold(fake);

    // Assert
    expect(fake.layout.filled).toStrictEqual(["begun", "done"]);
    expect(told).toMatchObject([{ stores: [JSONL_FS], writing: wroteAs("kept", "kept", "kept") }]);
  });
});

const fillSqlite = () => Promise.reject(new Error("disk full"));

describe("facts copy, a lost SQLite file that can't be begun again", () => {
  it("is refused before anything's compared, nothing written", async () => {
    // Arrange
    const fake = await eachLacking({ seen: { ...TRIO_SEEN, sqlite: "absent" } });

    // Act
    const ctx = { ...fake.ctx, facts: { ...fake.ctx.facts, fillSqlite } };
    const { words, told } = await copyTold({ ...fake, ctx });

    // Assert
    expect(words).toMatch(
      /^dalbo: STORE_WRITE_FAILED: sqlite didn't take them \(disk full\)\n {2}nothing was written: /u,
    );
    expect(told).toMatchObject([{ stores: ["sqlite"], writing: null }]);
  });
});

describe("what's no store's failure", () => {
  it("goes on as it was", async () => {
    // Arrange
    const thrown = new StoreMovedOn({ code: "STORE_MISSING", message: [] });

    // Act
    const stopping = stoppingAt("sqlite", copyReached(), () => Promise.reject(thrown));

    // Assert
    await expect(stopping).rejects.toBe(thrown);
  });
});
