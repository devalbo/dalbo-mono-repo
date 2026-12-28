import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, renameSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
const d = mkdtempSync(join(tmpdir(), "moved-"));
const f = join(d, "db.sqlite");
const mk = (p) => {
  const c = new DatabaseSync(p);
  c.exec("PRAGMA journal_mode=WAL; CREATE TABLE t(x)");
  return c;
};
mk(f).close();
const w = new DatabaseSync(f);
w.prepare("SELECT * FROM t").all();
for (const s of ["-wal", "-shm", ""])
  if (existsSync(f + s)) renameSync(f + s, join(d, "old.sqlite" + s));
mk(f).close();
let said = "wrote, no error";
try {
  w.exec("BEGIN IMMEDIATE; INSERT INTO t VALUES (1); COMMIT");
} catch (e) {
  said = e.message;
}
try {
  w.close();
} catch {}
console.log(
  said,
  "| new store rows:",
  new DatabaseSync(f).prepare("SELECT count(*) n FROM t").get().n,
  "| old file rows:",
  new DatabaseSync(join(d, "old.sqlite")).prepare("SELECT count(*) n FROM t").get().n,
);
