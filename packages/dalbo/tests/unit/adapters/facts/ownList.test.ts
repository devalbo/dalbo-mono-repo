import { rmSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import type { StoreFolder } from "dalbo-facts";
import { sliceAddedFact, snapshot } from "dalbo-facts/shared-test";
import type { ListDiffers } from "dalbo-store-interface";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { parityOver } from "#shared-test/index.ts";
import { JSON_CHOICE, realFacts } from "./given.ts";
import { listShortened, trioWithJournal } from "./trioStopped.ts";

/** Each way SQLite's own list can differ, by real files, on each set of stores (slice-062, Design 4's table). */

/** A migration of a newer dalbo's, added to SQLite's list. */
const listLengthened = (folder: StoreFolder): void => {
  using db = new DatabaseSync(sqliteIn(folder));
  db.exec(
    "INSERT INTO __drizzle_migrations (name, hash) VALUES ('20991231000000_newer', lower(hex(zeroblob(32))))",
  );
};
/** SQLite's file taken away, and what it keeps beside it. */
const gone = (folder: StoreFolder): void => {
  for (const beside of ["", "-wal", "-shm"])
    rmSync(`${sqliteIn(folder)}${beside}`, { force: true });
};

const WAYS: readonly {
  readonly is: ListDiffers["is"];
  readonly how: "shorter" | "longer" | "gone" | "empty" | "spoilt";
  readonly made: (folder: StoreFolder) => void;
}[] = [
  { is: "older", how: "shorter", made: listShortened },
  { is: "diverged", how: "longer", made: listLengthened },
  { is: "missing", how: "gone", made: gone },
  {
    is: "missing",
    how: "empty",
    made: (folder) => {
      gone(folder);
      writeFileSync(sqliteIn(folder), "");
    },
  },
  {
    is: "unreadable",
    how: "spoilt",
    made: (folder) => {
      gone(folder);
      writeFileSync(sqliteIn(folder), "not a database");
    },
  },
];

/** What's in a folder, but for what SQLite makes beside its file to read it. */
const kept = (folder: Parameters<typeof snapshot>[0]) =>
  Object.entries(snapshot(folder)).filter(([name]) => !/-(?:wal|shm)$/u.test(name));

describe("SQLite's file not as its config says, on each set of stores", () => {
  it.each(WAYS)("is refused where it's $how, every store as it was", async ({ is, made }) => {
    // Arrange
    const { folder, root, judged, pair } = await trioWithJournal();
    made(folder);
    const before = [kept(folder), kept(root)];
    const facts = parityOver(realFacts());

    // Act
    const opened = await Promise.allSettled([
      facts.open(judged, { ...JSON_CHOICE, kind: "sqlite" }),
      facts.open(pair, { ...JSON_CHOICE, kind: "parity" }),
      facts.open(judged, { ...JSON_CHOICE, kind: "parity" }),
    ]);

    // Assert
    const refused = { status: "rejected", reason: { differs: { is } } };
    expect(opened).toMatchObject([refused, refused, refused]);
    expect([kept(folder), kept(root)]).toStrictEqual(before);
  });
});

describe("an older dalbo that has the three open, its SQLite file brought up by a newer one", () => {
  it("is refused its read and its write, and no store is written", async () => {
    // Arrange
    const { folder, root, judged } = await trioWithJournal();
    const facts = parityOver(realFacts());
    await using trio = await facts.open(judged, { ...JSON_CHOICE, kind: "parity" });
    const before = kept(root);
    listLengthened(folder);

    // Act
    const read = trio.list("sliceAdded");
    const written = trio.exclusive(() => trio.write([sliceAddedFact()]));
    const came = await Promise.allSettled([read, written]);

    // Assert
    const refused = { status: "rejected", reason: { differs: { is: "diverged" } } };
    expect(came).toMatchObject([refused, refused]);
    expect(kept(root)).toStrictEqual(before);
    await using evolu = await facts.open(judged, { ...JSON_CHOICE, kind: "evolu" });
    const rows = await evolu.list("sliceAdded");
    expect(rows).toHaveLength(1);
  });
});
