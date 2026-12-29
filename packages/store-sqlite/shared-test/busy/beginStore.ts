// A second process for tests of two making one store at once (slice-062d): begins a write on the
// SQLite file given, says "ready", and lets go by itself after the ms given, having written nothing.
// The test's own process can't tell it to: SQLite's wait stops it. Run by `beginningStore` in `busyStores.ts`.
import { DatabaseSync } from "node:sqlite";
import { setTimeout } from "node:timers/promises";
import { sqliteFileSchema } from "#src/sqliteStore.ts";

const [given, ms] = process.argv.slice(2);
const db = new DatabaseSync(sqliteFileSchema.parse(given));
db.exec("BEGIN IMMEDIATE");
process.stdout.write("ready\n");
await setTimeout(Number(ms));
db.exec("ROLLBACK");
db.close();
