import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { devParityStore } from "../../../src/facts/devParityStore.ts";
import { evoluFolderSchema, openEvoluStore } from "../../../src/facts/evoluStore.ts";
import { relayAddressSchema } from "../../../src/facts/relayAddress.ts";
import {
  makeSqliteStore,
  openSqliteStore,
  sqliteFileSchema,
} from "../../../src/facts/sqliteStore.ts";
import { kindsContract } from "../../helpers/kindsContract.ts";
import { KIND_EVOLU, KIND_SQLITE } from "../../helpers/kindTables.ts";

/** The 36 kinds in SQLite and in the pair (slice-003a2a, part 4); in memory and Evolu, by theirs. */

/** Nothing listens on port 9 (discard): each author's database keeps its own writes. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");

kindsContract("sqlite", async () => {
  const file = sqliteFileSchema.parse(
    join(await mkdtemp(join(tmpdir(), "dalbo-sqlite-")), "dalbo-db.sqlite"),
  );
  makeSqliteStore(KIND_SQLITE, file);
  return (author, lists) =>
    Promise.resolve(openSqliteStore({ ...KIND_SQLITE, lists }, file, author));
});

describe("the sqlite store's checks, under the kinds (slice-003a2a)", () => {
  it("refuses, in SQLite itself, a whole number under its least, or a yes or no not 1 or 0", async () => {
    const file = sqliteFileSchema.parse(
      join(await mkdtemp(join(tmpdir(), "dalbo-sqlite-")), "dalbo-db.sqlite"),
    );
    makeSqliteStore(KIND_SQLITE, file);
    const raw = new DatabaseSync(file);
    // Plain values on purpose: these rows go round the schema, straight to SQLite.
    const ended = (durationMs: number | string) => () =>
      raw
        .prepare(
          `INSERT INTO run_ended (id, at_time, run_id, run_outcome, duration_ms) VALUES ('x', 'a', 'r', 'stopped', ?)`,
        )
        .run(durationMs);
    expect(ended(-1)).toThrow(/CHECK constraint failed: run_ended_duration_ms/u);
    expect(ended(1.5)).toThrow(/CHECK constraint failed: run_ended_duration_ms/u);
    expect(ended("ten")).toThrow(/CHECK constraint failed: run_ended_duration_ms/u);
    const labelled = (atEntry: number) => () =>
      raw
        .prepare(
          `INSERT INTO row_labelled (id, at_time, about_kind, about_id, label, labels_blob, labelled_at_entry) VALUES ('y', 'a', 'sliceAdded', 'i', 'nit', 'b', ?)`,
        )
        .run(atEntry);
    expect(labelled(2)).toThrow(/CHECK constraint failed: row_labelled_labelled_at_entry/u);
    expect(labelled(1)).not.toThrow();
    raw.close();
  });
});

kindsContract("DevParityStore", async () => {
  const folder = await mkdtemp(join(tmpdir(), "dalbo-pair-"));
  const file = sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));
  makeSqliteStore(KIND_SQLITE, file);
  const evolu = evoluFolderSchema.parse(join(folder, "dalbo-db-evolu"));
  return async (author, lists) =>
    devParityStore({
      sqlite: openSqliteStore({ ...KIND_SQLITE, lists }, file, author),
      own: await openEvoluStore(
        { ...KIND_EVOLU, lists },
        { folder: evolu, author, relay: NO_RELAY },
      ),
      others: [],
    });
});
