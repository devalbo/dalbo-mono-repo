// A second process for slice-033's scenarios: holds the SQLite file given, says "ready", and lets go when its
// stdin closes. `file`: nobody else can open it (in WAL mode only an exclusive locking mode with a write behind it
// does that). `open`: open, once written, so its `-wal` has something in it, and no lock held. `writing`: the write lock alone, others still reading. `killed`: kills itself with the file open, its
// `-wal` and `-shm` left beside it. The rows of the store's own tables are never touched.
import { DatabaseSync } from "node:sqlite";

const [file, how] = process.argv.slice(2);
if (file === undefined) throw new Error("holdSqlite: no file given");
const db = new DatabaseSync(file, { timeout: 10_000 });
/** A write that leaves the store as it was. */
const PROBE =
  "BEGIN IMMEDIATE; CREATE TABLE held_probe (x); COMMIT; BEGIN IMMEDIATE; DROP TABLE held_probe; COMMIT;";
if (how === "open") db.exec(PROBE);
if (how === "writing") db.exec("BEGIN IMMEDIATE");
if (how === "file") db.exec(`PRAGMA locking_mode = EXCLUSIVE; ${PROBE}`);
if (how === "killed") {
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA wal_autocheckpoint = 0; ${PROBE}`);
  process.kill(process.pid, "SIGKILL");
}
process.stdout.write("ready\n");
process.stdin.on("end", () => {
  db.close();
});
process.stdin.resume();
