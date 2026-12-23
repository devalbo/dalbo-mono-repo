import { NODE_TIMING } from "../../../helpers/locks/timed.ts";
import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it } from "vitest";
import { bringUpIn } from "../../../../src/facts/layout/bringUp.ts";
import { sqliteRowsIn } from "../../../../src/facts/migrating/readOld.ts";
import { rewriteOld } from "../../../../src/facts/migrating/rewrite.ts";
import { type OldRow } from "../../../../src/facts/basics/oldRows.ts";
import { factTypeNameSchema, fieldNameSchema } from "../../../../src/facts/schema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
} from "../../../../src/facts/sqliteStore.ts";
import { columnNameOf, tableNameOf } from "../../../../src/facts/sqliteTables.ts";
import { storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { migrationsUpTo } from "../../../helpers/invented.ts";
import { factOf } from "../../../helpers/kindFacts.ts";
import { OLD_MESSAGES, oldIdOf, REWRITER, VK7 } from "../../../helpers/older/oldMessages.ts";
import { scratchFolder } from "../../../helpers/folders.ts";
import { sqliteIn } from "../../../helpers/sqlite/sqliteFiles.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { factsGiven } from "../../../helpers/storeFiles.ts";

/**
 * SQLite's older dalbo's rows rewritten in place, at its bring-up (slice-012c, R8: devalbo, "In
 * place, behind backup"): read before its migrations run, then each old row deleted and the
 * rewritten kept, in one transaction; a rerun finding none.
 */

let place: { readonly folder: string };
beforeEach(() => {
  place = scratchFolder();
});

/** A store at the sixth migration holding `rows` as an older dalbo wrote them, a column a field. */
const storeOf = (rows: readonly OldRow[]) => {
  const file = sqliteIn(place.folder);
  makeSqliteStore(
    { ...DALBO_SQLITE, migrations: migrationsUpTo(6) },
    file,
    TEN_SECONDS,
    NODE_TIMING,
  );
  const db = new DatabaseSync(file);
  for (const { type, id, author, fields } of rows) {
    const values = { id, author, ...fields };
    const columns = Object.keys(values).map((name) =>
      ["id", "author"].includes(name) ? name : columnNameOf(fieldNameSchema.parse(name)),
    );
    const table = tableNameOf(factTypeNameSchema.parse(type));
    const holes = columns.map(() => "?").join(", ");
    db.prepare(`INSERT INTO "${table}" (${columns.join(", ")}) VALUES (${holes})`).run(
      ...Object.values(values).map((value) => (typeof value === "boolean" ? Number(value) : value)),
    );
  }
  db.close();
  return file;
};

/** The store in `place` brought up, its older rows rewritten. */
const broughtUp = () =>
  bringUpIn(storeFolderSchema.parse(place.folder), "sqlite", REWRITER, factsGiven());

describe("SQLite's older dalbo's rows rewritten in place (slice-012c, R8)", () => {
  it("reads every row as it was written, the older kinds too, before its migrations run", () => {
    const read = sqliteRowsIn(storeOf(OLD_MESSAGES), TEN_SECONDS, NODE_TIMING);
    expect(read.map(({ type, id }) => `${type} ${id}`).toSorted()).toEqual(
      OLD_MESSAGES.map(({ type, id }) => `${type} ${id}`).toSorted(),
    );
  });

  it("holds the rewrite's rows after, none of the old, the same ids as every store's rewrite", async () => {
    const file = storeOf(OLD_MESSAGES);
    const expected = await rewriteOld(OLD_MESSAGES, REWRITER);
    const up = await broughtUp();
    expect(up).toEqual({ authors: [], ids: expected.ids });
    const held = sqliteRowsIn(file, TEN_SECONDS, NODE_TIMING).map(({ id }) => id);
    expect(held.toSorted()).toEqual(expected.written.map(({ id }) => id).toSorted());
  });

  it("refuses a row it can't read as its kind, naming it, before anything is changed", () => {
    const [, , , , label] = OLD_MESSAGES;
    if (label === undefined) throw new Error("the label");
    const odd = { ...label, fields: { ...label.fields, label: "Not A Label" } };
    expect(() => sqliteRowsIn(storeOf([odd]), TEN_SECONDS, NODE_TIMING)).toThrow(
      new RegExp(`^rowLabelled ${oldIdOf("E")} can't be migrated: not a valid rowLabelled`, "u"),
    );
  });

  it("finds nothing to rewrite at a rerun, its store current", async () => {
    storeOf(OLD_MESSAGES);
    await broughtUp();
    expect((await broughtUp()).ids.size).toBe(0);
  });

  it("keeps the old rows when a rewritten one is refused: one transaction, all or none", async () => {
    const file = storeOf([]);
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    const store = openSqliteStore(DALBO_SQLITE, file, VK7, TEN_SECONDS, NODE_TIMING);
    const message = factOf("slikWritten");
    await store.keep([{ id: oldIdOf("A"), author: VK7, fact: message }]);
    const db = new DatabaseSync(file);
    db.exec(`CREATE TRIGGER refusing BEFORE INSERT ON slik_relates_to
      BEGIN SELECT RAISE(ABORT, 'refused by the test'); END`);
    db.close();
    const relation = { id: oldIdOf("B"), author: VK7, fact: factOf("slikRelatesTo") };
    await expect(store.rewrite([oldIdOf("A")], [relation])).rejects.toThrow(/refused by the test/u);
    expect(await store.list("slikWritten")).toHaveLength(1);
    await store[Symbol.asyncDispose]();
  });
});
