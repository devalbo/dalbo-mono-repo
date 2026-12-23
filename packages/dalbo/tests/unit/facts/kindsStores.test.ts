import { NODE_TIMING } from "../../helpers/locks/timed.ts";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { devParityStore } from "../../../src/facts/devParityStore.ts";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "../../../src/facts/evoluStore.ts";
import { relayAddressSchema } from "../../../src/facts/relayAddress.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  sqliteFileSchema,
} from "../../../src/facts/sqliteStore.ts";
import { kindsContract } from "../../helpers/kindsContract.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { wsAt } from "../../helpers/parts.ts";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";
import { nodeProcesses } from "../../../src/adapters/node.ts";
import { realClock } from "../../../src/facts/basics/clock.ts";

/** The 36 kinds in SQLite and in the pair (slice-003a2a, part 4); in memory and Evolu, by theirs. */

/** Nothing listens on port 9 (discard): each author's database keeps its own writes. */
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

kindsContract("sqlite", () => {
  const file = sqliteFileSchema.parse(join(tempFolder("dalbo-sqlite-"), "dalbo-db.sqlite"));
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  return Promise.resolve((author, lists) =>
    Promise.resolve(
      openSqliteStore({ ...DALBO_SQLITE, lists }, file, author, TEN_SECONDS, NODE_TIMING),
    ),
  );
});

describe("the sqlite store's checks, under the kinds (slice-003a2a)", () => {
  it("refuses, in SQLite itself, a whole number under its least, or a yes or no not 1 or 0", () => {
    const file = sqliteFileSchema.parse(join(tempFolder("dalbo-sqlite-"), "dalbo-db.sqlite"));
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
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

kindsContract("DevParityStore", () => {
  const folder = tempFolder("dalbo-pair-");
  const file = sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  const evolu = evoluFolderSchema.parse(join(folder, "dalbo-db-evolu"));
  return Promise.resolve(async (author, lists) =>
    devParityStore({
      sqlite: openSqliteStore({ ...DALBO_SQLITE, lists }, file, author, TEN_SECONDS, NODE_TIMING),
      evolu: await openEvoluStore(
        { ...DALBO_EVOLU, lists },
        {
          folder: evolu,
          author,
          relay: NO_RELAY,
          clock: realClock,
          running: nodeProcesses.running,
        },
      ),
      json: null,
    }),
  );
});
