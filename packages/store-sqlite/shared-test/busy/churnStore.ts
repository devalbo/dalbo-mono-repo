// A second process for tests of reading a store that's busy (slice-003a2c, step 2): makes the
// SQLite file given with `__drizzle_migrations` holding the rows on its argv (name=hash), or, given none, the list it has already, says
// "ready", then until its stdin closes opens the file, writes to a table of its own, checkpoints
// every third time, and closes it, without pause: the list never changes, the files under it do.
// Run by `churningStore` in `busyStores.ts`.
import { DatabaseSync } from "node:sqlite";
import { sqliteFileSchema } from "#src/sqliteStore.ts";

const [given, ...rows] = process.argv.slice(2);
const file = sqliteFileSchema.parse(given);
// another may have it as it's come to: waited for as long as dalbo waits
const timeout = 10_000;
const made = new DatabaseSync(file, { timeout });
made.exec("PRAGMA journal_mode = WAL;");
made.exec(
  "CREATE TABLE IF NOT EXISTS __drizzle_migrations (id INTEGER PRIMARY KEY, hash text NOT NULL, created_at numeric, name text, applied_at TEXT); CREATE TABLE IF NOT EXISTS churn (n INTEGER);",
);
const insert = made.prepare("INSERT INTO __drizzle_migrations (name, hash) VALUES (?, ?)");
for (const row of rows) {
  const [name, hash] = row.split("=");
  insert.run(name ?? "", hash ?? "");
}
made.close();
const stopping = new AbortController();
process.stdin.on("end", () => {
  stopping.abort();
});
process.stdin.resume();
process.stdout.write("ready\n");
const once = (): void => {
  const db = new DatabaseSync(file, { timeout });
  db.exec("PRAGMA journal_mode = WAL;");
  const { lastInsertRowid } = db.prepare("INSERT INTO churn DEFAULT VALUES").run();
  if (Number(lastInsertRowid) % 3 === 1) db.exec("PRAGMA wal_checkpoint(TRUNCATE);");
  db.close();
  if (!stopping.signal.aborted) setImmediate(once);
};
once();
