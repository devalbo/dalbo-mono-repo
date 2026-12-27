import { DatabaseSync } from "node:sqlite";
import { chmodSync, readdirSync, statSync, accessSync, constants, rmSync } from "node:fs";
const ls = (d) =>
  readdirSync(d)
    .map((f) => f + " " + (statSync(d + "/" + f).mode & 0o777).toString(8))
    .join(", ");
const step = (n, f) => {
  try {
    console.log(n, "ok", f() ?? "");
  } catch (e) {
    console.log(n, "ERR", e.errcode, e.message);
  }
};
const write = (p) => {
  const c = new DatabaseSync(p, { timeout: 100 });
  try {
    c.exec("PRAGMA journal_mode = WAL");
    c.exec("BEGIN IMMEDIATE");
    c.exec("insert into t values (1)");
    c.exec("COMMIT");
  } finally {
    c.close();
  }
};
for (const look of [false, true]) {
  rmSync("w", { recursive: true, force: true });
  (await import("node:fs")).mkdirSync("w");
  const p = "w/a.sqlite";
  {
    const c = new DatabaseSync(p);
    c.exec("PRAGMA journal_mode = WAL; create table t(x)");
    c.close();
  }
  console.log("--- look first:", look, "|", ls("w"));
  chmodSync(p, 0o444);
  step("write, read-only", () => {
    if (look) accessSync(p, constants.W_OK);
    write(p);
  });
  console.log("  left:", ls("w"));
  chmodSync(p, 0o644);
  step("write, writable again", () => write(p));
  console.log("  left:", ls("w"));
  for (const s of ["-shm", "-wal"]) step("chmod " + s, () => chmodSync(p + s, 0o644));
  step("write after chmod of -shm/-wal", () => write(p));
  console.log("  left:", ls("w"));
}
