// node look-while-held.ts <packages/dalbo> <scratch folder>, both absolute (cl-rv1, 2026-12-22): the migrations' look, the file
// held exclusively: given when the store was closed cleanly, held off when a killed dalbo left its -wal and -shm.
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
const pkg = process.argv[2]!,
  root = process.argv[3]!;
const { readMigrations } = await import(join(pkg, "src/facts/layout/migrations.ts"));
const { DALBO_SQLITE, makeSqliteStore, sqliteFileSchema } = await import(
  join(pkg, "src/facts/sqliteStore.ts")
);
const beside = (f: string) =>
  ["-wal", "-shm"]
    .map((x) => (existsSync(f + x) ? `${x} ${statSync(f + x).size}` : `no ${x}`))
    .join(", ");
const hold = (f: string) => {
  const h = new DatabaseSync(f);
  h.exec("PRAGMA locking_mode=EXCLUSIVE; BEGIN IMMEDIATE; CREATE TABLE zz(a); COMMIT;");
  return h;
};
const say = async (name: string, f: string) => {
  const at = Date.now();
  const r = await readMigrations(f, 300);
  console.log(
    `${name} | ${beside(f)} | ${"migrations" in r ? "list given" : JSON.stringify(r)} ${Date.now() - at}ms`,
  );
};
for (const [name, left] of [
  ["closed cleanly, then held exclusively", false],
  ["left by a killed dalbo (-wal and -shm), then held exclusively", true],
] as const) {
  const f = sqliteFileSchema.parse(
    join(root, `${left}-dalbo-db.sqlite`.replace(/^/, ""))
      .replace(/(true|false)-/, `$1/`)
      .replace(/^/, ""),
  );
  const { mkdirSync } = await import("node:fs");
  mkdirSync(join(root, String(left)), { recursive: true });
  makeSqliteStore(DALBO_SQLITE, f);
  if (left)
    spawnSync(process.execPath, [
      "-e",
      `const {DatabaseSync}=require("node:sqlite");const d=new DatabaseSync(${JSON.stringify(f)});d.exec("PRAGMA journal_mode=WAL;PRAGMA wal_autocheckpoint=0;CREATE TABLE yy(a);INSERT INTO yy VALUES(1)");process.kill(process.pid,"SIGKILL")`,
    ]);
  console.log("before:", beside(f));
  const h = hold(f);
  await say(name, f);
  h.close();
}
