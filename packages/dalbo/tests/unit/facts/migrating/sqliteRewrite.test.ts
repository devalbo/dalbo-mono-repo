import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it } from "vitest";
import { blobSchema } from "../../../../src/facts/kinds/brands.ts";
import { bringUpIn } from "../../../../src/facts/layout/bringUp.ts";
import { migrationNameSchema } from "../../../../src/facts/layout/config.ts";
import { sqliteRowsIn } from "../../../../src/facts/migrating/readOld.ts";
import { type OldRow, rewriteOld } from "../../../../src/facts/migrating/rewrite.ts";
import { factIdSchema, factTypeNameSchema, fieldNameSchema } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
} from "../../../../src/facts/sqliteStore.ts";
import { columnNameOf, tableNameOf } from "../../../../src/facts/sqliteTables.ts";
import { storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { migrationsUpTo } from "../../../helpers/invented.ts";
import { factOf } from "../../../helpers/kindFacts.ts";
import { rawRowOf } from "../../../helpers/kindRows.ts";
import { scratchFolder, sqliteIn } from "../../../helpers/storeFiles.ts";

/**
 * SQLite's older dalbo's rows rewritten in place, at its bring-up (slice-012c, R8: devalbo, "In
 * place, behind backup"): read before its migrations run, then each old row deleted and the
 * rewritten kept, in one transaction; a rerun finding none.
 */

const VK7 = agentSchema.parse("cl-vk7");
const ALBO1 = agentSchema.parse("cl-albo1");
const BY = {
  runner: agentSchema.parse("cl-ops1"),
  migration: migrationNameSchema.parse("20261220162356_facts"),
  labelsBlob: blobSchema.parse("e27b1b77e1eb66a3ac41edda4a1b1566b2dfe1da"),
};
const idOf = (letter: string) => factIdSchema.parse(letter.repeat(22));
const at = (minute: number) => `2026-12-13T10:${String(minute).padStart(2, "0")}:00.000Z`;
const written = (number: number, replaces: string | null, minute: number) =>
  rawRowOf("slikWritten", { slikNumber: number, replacesSlikId: replaces, atTime: at(minute) });

/** A message, its replacement, seen, answered, and the replacement accepted. */
const OLD: readonly OldRow[] = [
  { type: "slikWritten", id: idOf("A"), author: VK7, fields: written(1, null, 1) },
  { type: "slikWritten", id: idOf("B"), author: VK7, fields: written(2, idOf("A"), 2) },
  {
    type: "slikSeen",
    id: idOf("C"),
    author: ALBO1,
    fields: rawRowOf("slikSeen", { slikId: idOf("B"), atTime: at(3) }),
  },
  {
    type: "slikAnswers",
    id: idOf("D"),
    author: ALBO1,
    fields: { atTime: at(4), slikId: idOf("A"), answersSlikId: idOf("B") },
  },
  {
    type: "rowLabelled",
    id: idOf("E"),
    author: ALBO1,
    fields: {
      ...rawRowOf("rowLabelled"),
      atTime: at(5),
      aboutKind: "slikWritten",
      aboutId: idOf("B"),
    },
  },
];

let place: { readonly folder: string };
beforeEach(() => {
  place = scratchFolder();
});

/** A store at the sixth migration holding `rows` as an older dalbo wrote them, a column a field. */
const storeOf = (rows: readonly OldRow[]) => {
  const file = sqliteIn(place.folder);
  makeSqliteStore({ ...DALBO_SQLITE, migrations: migrationsUpTo(6) }, file);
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

describe("SQLite's older dalbo's rows rewritten in place (slice-012c, R8)", () => {
  it("reads every row as it was written, the older kinds too, before its migrations run", () => {
    const read = sqliteRowsIn(storeOf(OLD));
    expect(read.map(({ type, id }) => `${type} ${id}`).toSorted()).toEqual(
      OLD.map(({ type, id }) => `${type} ${id}`).toSorted(),
    );
  });

  it("holds the rewrite's rows after, none of the old, the same ids as every store's rewrite", async () => {
    const file = storeOf(OLD);
    const expected = await rewriteOld(OLD, BY);
    const up = await bringUpIn(storeFolderSchema.parse(place.folder), "sqlite", BY);
    expect(up).toEqual({ authors: [], ids: expected.ids });
    const held = sqliteRowsIn(file).map(({ id }) => id);
    expect(held.toSorted()).toEqual(expected.written.map(({ id }) => id).toSorted());
  });

  it("refuses a row it can't read as its kind, naming it, before anything is changed", () => {
    const [, , , , label] = OLD;
    if (label === undefined) throw new Error("the label");
    const odd = { ...label, fields: { ...label.fields, label: "Not A Label" } };
    expect(() => sqliteRowsIn(storeOf([odd]))).toThrow(
      new RegExp(`^rowLabelled ${idOf("E")} can't be migrated: not a valid rowLabelled`, "u"),
    );
  });

  it("finds nothing to rewrite at a rerun, its store current", async () => {
    storeOf(OLD);
    const folder = storeFolderSchema.parse(place.folder);
    await bringUpIn(folder, "sqlite", BY);
    expect((await bringUpIn(folder, "sqlite", BY)).ids.size).toBe(0);
  });

  it("keeps the old rows when a rewritten one is refused: one transaction, all or none", async () => {
    const file = storeOf([]);
    makeSqliteStore(DALBO_SQLITE, file);
    const store = openSqliteStore(DALBO_SQLITE, file, VK7);
    const message = factOf("slikWritten");
    await store.keep([{ id: idOf("A"), author: VK7, fact: message }]);
    const db = new DatabaseSync(file);
    db.exec(`CREATE TRIGGER refusing BEFORE INSERT ON slik_relates_to
      BEGIN SELECT RAISE(ABORT, 'refused by the test'); END`);
    db.close();
    const relation = { id: idOf("B"), author: VK7, fact: factOf("slikRelatesTo") };
    await expect(store.rewrite([idOf("A")], [relation])).rejects.toThrow(/refused by the test/u);
    expect(await store.list("slikWritten")).toHaveLength(1);
    await store.close();
  });
});
