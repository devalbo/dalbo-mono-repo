// A second process for tests of reading a store that's in use (slice-003a2c, step 2): opens the
// SQLite file given, makes `__drizzle_migrations` with the rows given on its argv as name=hash,
// keeps every write in the `-wal` (no checkpoint), says "ready", and holds the file open until its
// stdin closes. Run by `holdingStore` in `busyStores.ts`.
import { DatabaseSync } from "node:sqlite";
import { sqliteFileSchema } from "#src/sqliteStore.ts";

const [given, ...rows] = process.argv.slice(2);
const file = sqliteFileSchema.parse(given);
const db = new DatabaseSync(file);
db.exec("PRAGMA journal_mode = WAL; PRAGMA wal_autocheckpoint = 0;");
db.exec(
  "CREATE TABLE IF NOT EXISTS __drizzle_migrations (id INTEGER PRIMARY KEY, hash text NOT NULL, created_at numeric, name text, applied_at TEXT)",
);
const insert = db.prepare("INSERT INTO __drizzle_migrations (name, hash) VALUES (?, ?)");
for (const row of rows) {
  const [name, hash] = row.split("=");
  insert.run(name ?? "", hash ?? "");
}
process.stdout.write("ready\n");
process.stdin.on("end", () => {
  db.close();
});
process.stdin.resume();
