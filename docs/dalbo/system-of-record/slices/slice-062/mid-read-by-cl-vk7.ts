import fs, {
  copyFileSync,
  mkdtempSync,
  openSync,
  readFileSync,
  writeFileSync,
  writeSync,
  closeSync,
} from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
const M = "/Users/ajb/Projects/devalbo.com/dalbo-mono-repo/packages/dalbo";
const { readMigrations } = await import(`${M}/src/facts/layout/migrations.ts`);
const { NODE_TIMING, waitOf } = await import(`${M}/../facts/shared-test/index.ts`);
const real = DatabaseSync.prototype.prepare;
const hash = "a".repeat(64);
const made = (rows: number) => {
  const file = join(
    mkdtempSync("/private/tmp/claude-501/s/887509805237/scratchpad/062/s-"),
    "dalbo-db.sqlite",
  );
  const db = new DatabaseSync(file);
  db.exec(
    "PRAGMA journal_mode=WAL; PRAGMA wal_autocheckpoint=0; CREATE TABLE __drizzle_migrations (id INTEGER PRIMARY KEY, name TEXT, hash TEXT)",
  );
  for (let i = 1; i <= rows; i += 1)
    db.prepare("INSERT INTO __drizzle_migrations VALUES (?,?,?)").run(
      i,
      `2026122220035${i}_facts`,
      hash,
    );
  db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
  return { file, db };
};
const rootOf = (file: string) => {
  const d = new DatabaseSync(file, { readOnly: true });
  const r = real
    .call(d, "SELECT rootpage r FROM sqlite_master WHERE name='__drizzle_migrations'")
    .get() as any;
  d.close();
  return r.r as number;
};
/** At the list's query, once: `path`'s page of the list overwritten, or `then` run. */
const atTheList = (then: (db: DatabaseSync) => void) => {
  let done = 0;
  DatabaseSync.prototype.prepare = function (this: DatabaseSync, sql: string) {
    if (sql.startsWith("SELECT name, hash")) {
      done += 1;
      if (done === 1) then(this);
      else after();
    }
    return real.call(this, sql);
  } as any;
  let after = () => {};
  return { times: () => done };
};
const garble = (path: string, page: number) => {
  const fd = openSync(path, "r+");
  writeSync(fd, Buffer.alloc(4096, 0xff), 0, 4096, (page - 1) * 4096);
  closeSync(fd);
};
const look = async (file: string) => {
  try {
    const g = await readMigrations(file, waitOf(300), NODE_TIMING);
    return JSON.stringify(g).slice(0, 110);
  } catch (e: any) {
    return `${e.constructor.name}: ${e.message.slice(0, 90)}`;
  } finally {
    DatabaseSync.prototype.prepare = real;
  }
};
for (let n = 1; n <= 5; n += 1) {
  {
    const { file, db } = made(2);
    db.close();
    const page = rootOf(file);
    const t = atTheList(() => garble(file, page));
    console.log(n, "immutable      ", await look(file), "tries", t.times());
  }
  {
    const { file, db } = made(2);
    const page = rootOf(file);
    db.exec("CREATE TABLE other (x); ");
    const t = atTheList(() => garble(file, page));
    console.log(n, "readonly_shm   ", await look(file), "tries", t.times());
    db.close();
  }
  {
    const { file, db } = made(2);
    const page = rootOf(file);
    db.exec("CREATE TABLE other (x)");
    const alone = `${file}.alone`;
    copyFileSync(file, alone);
    copyFileSync(`${file}-wal`, `${alone}-wal`);
    db.close();
    const t = atTheList((d) => {
      garble(d.location()!, page);
      writeFileSync(alone, readFileSync(alone));
    });
    console.log(n, "copy           ", await look(alone), "tries", t.times());
  }
  {
    const { file, db } = made(2);
    db.close();
    const page = file;
    const t = atTheList((d) => {
      const w = new DatabaseSync(page);
      w.exec(
        "UPDATE __drizzle_migrations SET hash='half' WHERE id=2; PRAGMA wal_checkpoint(TRUNCATE)",
      );
      w.close();
    });
    console.log(n, "refused row    ", await look(file), "tries", t.times());
  }
  {
    const { file, db } = made(2);
    db.close();
    const stat = fs.statSync;
    let first = true;
    let w: DatabaseSync | undefined;
    (fs as any).statSync = (p: any, ...a: any[]) => {
      try {
        return (stat as any)(p, ...a);
      } finally {
        if (first && String(p) === `${file}-wal`) {
          first = false;
          w = new DatabaseSync(file);
          w.exec(
            `PRAGMA wal_autocheckpoint=0; INSERT INTO __drizzle_migrations VALUES (3,'20261222200353_facts','${hash}')`,
          );
        }
      }
    };
    syncBuiltinESMExports();
    const g = await readMigrations(file, waitOf(300), NODE_TIMING);
    fs.statSync = stat;
    syncBuiltinESMExports();
    w?.close();
    console.log(n, "-wal in the gap", "rows given", g.migrations?.length, "of 3 there");
  }
}
