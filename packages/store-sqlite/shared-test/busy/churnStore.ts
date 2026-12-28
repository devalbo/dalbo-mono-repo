// A second process for tests of reading a store that's busy (slice-003a2c, step 2): makes the
// SQLite file given with `__drizzle_migrations` holding the rows on its argv (name=hash), says
// "ready", then until its stdin closes opens the file, writes to a table of its own, checkpoints
// every third time, and closes it, without pause: the list never changes, the files under it do.
// Run by `churningStore` in `sqliteFiles.ts`.
import { DatabaseSync } from "node:sqlite";

const [file, ...rows] = process.argv.slice(2);
if (file === undefined) throw new Error("churnStore: no file given");
const made = new DatabaseSync(file);
made.exec("PRAGMA journal_mode = WAL;");
made.exec(
  "CREATE TABLE __drizzle_migrations (id INTEGER PRIMARY KEY, hash text NOT NULL, created_at numeric, name text, applied_at TEXT); CREATE TABLE churn (n INTEGER);",
);
const insert = made.prepare("INSERT INTO __drizzle_migrations (name, hash) VALUES (?, ?)");
for (const row of rows) {
  const [name, hash] = row.split("=");
  insert.run(name ?? "", hash ?? "");
}
made.close();
let going = true;
process.stdin.on("end", () => {
  going = false;
});
process.stdin.resume();
process.stdout.write("ready\n");
let turn = 0;
const once = (): void => {
  const db = new DatabaseSync(file, { timeout: 1000 });
  db.exec("PRAGMA journal_mode = WAL;");
  db.prepare("INSERT INTO churn (n) VALUES (?)").run(turn);
  if (turn % 3 === 0) db.exec("PRAGMA wal_checkpoint(TRUNCATE);");
  db.close();
  turn += 1;
  if (going) setImmediate(once);
};
once();
