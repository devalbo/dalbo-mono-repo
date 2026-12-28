// node which-hold-blocks.mjs <scratch folder> (cl-vk7, 2026-12-22): what each hold on a WAL file blocks
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
const dir = mkdtempSync(join(process.argv[2], "db-"));
let n = 0;
const holds = {
  "BEGIN IMMEDIATE": "BEGIN IMMEDIATE",
  "BEGIN EXCLUSIVE": "BEGIN EXCLUSIVE",
  "locking_mode EXCLUSIVE, a row written":
    "PRAGMA locking_mode = EXCLUSIVE; BEGIN IMMEDIATE; INSERT INTO t VALUES (2); COMMIT",
};
for (const [name, sql] of Object.entries(holds)) {
  const f = join(dir, `${n++}.sqlite`);
  const h = new DatabaseSync(f);
  h.exec("PRAGMA journal_mode = WAL; create table t(a); insert into t values (1)");
  h.exec(sql);
  const tried = (what, go) => {
    const at = Date.now();
    try {
      go();
      return `${what}: goes through`;
    } catch (e) {
      return `${what}: ${e.message} ${e.errcode}, ${Date.now() - at}ms`;
    }
  };
  let d;
  console.log(
    name,
    "|",
    tried("open and WAL", () => {
      d = new DatabaseSync(f, { timeout: 200 });
      d.exec("PRAGMA journal_mode = WAL");
    }),
    "|",
    tried("read", () => d.prepare("select * from t").all()),
    "|",
    tried("write", () => d.exec("BEGIN IMMEDIATE")),
  );
}
