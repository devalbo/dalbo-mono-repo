// node migrate-behind-while-held.mjs <packages/dalbo> <scratch folder>, both absolute (cl-rv1, 2026-12-22)
// A SQLite store one migration behind, which `facts migrate` brings up in place: another connection holds the file, or
// its write lock, while it runs; then let go, and run again. Then the row it held is listed.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
const [pkg, scratch] = process.argv.slice(2);
const { DALBO_SQLITE, makeSqliteStore, openSqliteStore } = await import(
  join(pkg, "src/facts/sqliteStore.ts")
);
const from =
  DALBO_SQLITE.migrations instanceof URL
    ? fileURLToPath(DALBO_SQLITE.migrations)
    : String(DALBO_SQLITE.migrations);
const HOLDS = {
  file: "PRAGMA locking_mode=EXCLUSIVE; BEGIN IMMEDIATE; CREATE TABLE held_probe(x); COMMIT; BEGIN IMMEDIATE; DROP TABLE held_probe; COMMIT;",
  writing: "BEGIN IMMEDIATE",
};
const one = async (kind) => {
  const base = mkdtempSync(join(scratch, "behind-"));
  const [store, ws, older] = ["store", "ws", "migrations"].map((name) => join(base, name));
  mkdirSync(store);
  mkdirSync(ws);
  writeFileSync(join(ws, "pnpm-workspace.yaml"), "packages: []\n");
  writeFileSync(join(ws, "package.json"), '{"name":"dalbo-mono-repo"}');
  cpSync(from, older, { recursive: true });
  const last = readdirSync(older)
    .filter((name) => /^\d{14}_/.test(name))
    .toSorted()
    .at(-1);
  rmSync(join(older, last), { recursive: true });
  const file = join(store, "dalbo-db.sqlite");
  const schema = { ...DALBO_SQLITE, migrations: older };
  makeSqliteStore(schema, file);
  const run = (...args) =>
    new Promise((done) => {
      const began = performance.now();
      const p = spawn(process.execPath, [join(pkg, "bin/dalbo.ts"), ...args], {
        cwd: ws,
        env: {
          PATH: process.env.PATH,
          HOME: base,
          TEST_DALBO_STORE_DIR: store,
          DALBO_STORE: "sqlite",
          DALBO_AUTHOR: "devalbo",
        },
      });
      let said = "";
      p.stdout.on("data", (x) => (said += x));
      p.stderr.on("data", (x) => (said += x));
      p.on("exit", (code) =>
        done({ code, s: ((performance.now() - began) / 1000).toFixed(1), said }),
      );
    });
  const say = (what, { code, s, said }) =>
    console.log(
      `${kind}, ${what}: exit ${code}, ${s} s | ${said.split("\n").filter(Boolean).slice(0, 2).join(" / ").slice(0, 230)}`,
    );
  say("init", await run("init", "--store", "sqlite"));
  const db = new DatabaseSync(file);
  db.exec(HOLDS[kind]);
  say("migrate, held", await run("facts", "migrate"));
  db.close();
  say("migrate, let go", await run("facts", "migrate"));
  say("slice add", await run("slice", "add", "--name", "after"));
  say("slices", await run("slices"));
};
await Promise.all(Object.keys(HOLDS).map(one));
