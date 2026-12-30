import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { type FilePath, sliceIdSchema, storeTypeSchema } from "dalbo-facts";
import { DALBO_SQLITE, type SqliteFile, knownMigrations } from "dalbo-store-sqlite";
import { textsOf, zipWith } from "#tests/helpers/exportZips.ts";
import { idOf } from "dalbo-facts/shared-test";
import { AS, passed, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { storeBefore } from "#tests/helpers/locks/storeBefore.ts";
import { dalbo, freshFolder, freshWorkspace, storeOf } from "#tests/helpers/realDalbo.ts";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";

/**
 * slice-033a's migration, which adds two words to `measured`, `dalbo` and `percent` (its contract, cases 10 and 21;
 * cl-rv1's verification): a store of each kind keeps both and gives them back, SQLite refusing them before it's
 * migrated; and an export from before it still imports, no row changed.
 */

const SPAWNS_MS = 120_000;
const storeSchema = storeTypeSchema.exclude(["parity"]);
const STORES = storeSchema.options;
/** Exported by `main`'s dalbo at f125945f, before the migration: two authors' slices, messages, a label, and runs. */
const OLDER_EXPORT = join(import.meta.dirname, "../../helpers/locks/olderExport.zip");

type Texts = Readonly<ReturnType<typeof textsOf>>;

/** A row of each file, by its file and whole text, but the header; none of these rows has a line break in it. */
const rowsOf = (texts: Texts) =>
  Object.entries(texts).flatMap(([name, text]) =>
    text
      .split("\r\n")
      .slice(1)
      .filter((line) => line !== "")
      .map((line) => `${name}: ${line}`),
  );

/** `zip` imported into a store of `kind` with nothing in it, and what that store then exports. */
const throughStore = async (zip: Uint8Array, kind: (typeof STORES)[number]): Promise<Texts> => {
  const workspace = await freshWorkspace();
  const env = { ...AS, DALBO_STORE: kind };
  await writeFile(join(workspace, "given.zip"), zip);
  const root = kind === "jsonl-fs" ? ["--root", rootOf(workspace)] : [];
  const ran = await dalbo(workspace, ["facts", "import", "given.zip", ...root], env);
  passed(ran);
  const exported = await dalbo(workspace, ["facts", "export", "again.zip"], env);
  passed(exported);
  const contents = await readFile(join(workspace, "again.zip"));
  return textsOf(new Uint8Array(contents));
};

const MEASURED = {
  repoId: "000000000000",
  atTime: "2026-12-22T19:00:00.000Z",
  aboutKind: null,
  aboutId: null,
  measureName: "from-before",
  fromSlikId: null,
  fromSlikNamed: null,
};
/** One by `dalbo`, and one of 250 `percent`: a share of the machine's cores may pass 100. */
const NEW_WORDS = [
  { ...MEASURED, measuredValue: 12, measureUnit: "ms", measuredBy: "dalbo" },
  { ...MEASURED, measuredValue: 250, measureUnit: "percent", measuredBy: "by-hand" },
];

/** The export with those two rows in it, named as this dalbo's own. */
const withNewWords = async (texts: Texts) => {
  const header = (texts["measured.csv"] ?? "").split("\r\n")[0] ?? "";
  const lines = NEW_WORDS.map((fact) => {
    const id = idOf({ type: "measured", ...fact }, "agent-a");
    const cells = new Map(Object.entries({ ...fact, id, author: "agent-a" }));
    return header
      .split(",")
      .map((column) => String(cells.get(column) ?? ""))
      .join(",");
  });
  const version = knownMigrations(DALBO_SQLITE.migrations).at(-1);
  if (version === undefined) throw new Error("dalbo has no migrations");
  // By id, as an export has them: the import holds the store to give back the same file.
  const measured = `${[header, ...lines.toSorted()].join("\r\n")}\r\n`;
  const zip = await zipWith(
    { ...texts, "measured.csv": measured },
    { repo: { id: null, name: "dalbo-mono-repo" }, version },
  );
  return {
    zip,
    lines,
  };
};

const older = async (): Promise<Uint8Array> => {
  const contents = await readFile(OLDER_EXPORT);
  return new Uint8Array(contents);
};

type Worded = "measured_by" | "measure_unit";
type NewWord = "dalbo" | "percent";
/** A row of `measured` there already, copied with one word changed, as SQLite takes it or refuses it. */
const copyRow = (file: SqliteFile, column: Worded, word: NewWord): void => {
  using db = new DatabaseSync(file);
  const row = db.prepare("SELECT * FROM measured LIMIT 1").get() ?? {};
  const changed = { ...row, id: idOf({ word }, null), [column]: word };
  const names = Object.keys(changed);
  db.prepare(
    `INSERT INTO measured (${names.join(", ")}) VALUES (${names.map(() => "?").join(", ")})`,
  ).run(...Object.values(changed));
};

describe("the words dalbo and percent (slice-033a, case 10)", () => {
  it.each(STORES)(
    "%s keeps a row by dalbo and one of 250 percent, and gives them back",
    async (kind) => {
      const old = await older();
      const { zip, lines } = await withNewWords(textsOf(old));
      const again = await throughStore(zip, kind);
      expect(rowsOf(again)).toStrictEqual(
        expect.arrayContaining(lines.map((line) => `measured.csv: ${line}`)),
      );
    },
    SPAWNS_MS,
  );

  it(
    "SQLite refuses each before facts migrate, and takes each after it",
    async () => {
      const workspace: FilePath = await freshWorkspace();
      const folder = storeOf(workspace);
      const beside = await freshFolder();
      await storeBefore(folder, join(beside, "older"), sliceIdSchema.parse("slice-001"));
      const env = { ...AS, DALBO_STORE: "sqlite" };
      const ran = await dalbo(workspace, ["init", "--store", "sqlite"], env);
      passed(ran);
      const copied = (column: Worded, word: NewWord): void => {
        copyRow(sqliteIn(folder), column, word);
      };
      expect(() => {
        copied("measured_by", "dalbo");
      }).toThrow(/CHECK/u);
      expect(() => {
        copied("measure_unit", "percent");
      }).toThrow(/CHECK/u);
      const migrated = await dalbo(workspace, ["facts", "migrate"], env);
      passed(migrated);
      copied("measured_by", "dalbo");
      copied("measure_unit", "percent");
      const exported = await dalbo(workspace, ["facts", "export", "after.zip"], env);
      passed(exported);
      const contents = await readFile(join(workspace, "after.zip"));
      const after = textsOf(new Uint8Array(contents));
      expect(after["measured.csv"]?.split("\r\n")).toHaveLength(3 + 2 + 2);
    },
    SPAWNS_MS,
  );
});

describe("an export from before the migration (slice-033a, case 21)", () => {
  it.each(STORES)(
    "%s: imported, every row there by its id, none rewritten",
    async (kind) => {
      const zip = await older();
      const given = rowsOf(textsOf(zip));
      expect(given.length).toBeGreaterThan(20);
      const texts = await throughStore(zip, kind);
      const again = rowsOf(texts);
      expect(again).toStrictEqual(expect.arrayContaining([...given]));
      // Only runs are new: the import's own.
      expect(
        again.filter((row) => !given.includes(row) && !row.startsWith("commandRan")),
      ).toStrictEqual([]);
    },
    SPAWNS_MS,
  );
});
