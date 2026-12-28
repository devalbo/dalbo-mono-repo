/**
 * killed-at-a-step.mts's steps, and Evolu's own (cl-rv1, 2026-12-23). `@evolu/nodejs` 4.6.1 has a compiled SQLite of
 * its own, so no statement of Evolu's goes by `node:sqlite` or `node:fs`. This puts a wrapper round its driver as the
 * module loads: each statement run by `exec`, or by a prepared one's, that isn't a plain read is a step.
 *
 * Loaded before dalbo: `TEST_STEPS=<log> TEST_KILLED_AT=<n> NODE_OPTIONS="--import <this file>"`. With no
 * TEST_KILLED_AT it counts. A `slice add` on Evolu alone: 182 steps, the same in three runs, where the other finds 8.
 */
import fs from "node:fs";
import fsp from "node:fs/promises";
import { registerHooks, syncBuiltinESMExports } from "node:module";
import { DatabaseSync, StatementSync } from "node:sqlite";

const at = Number(process.env.TEST_KILLED_AT ?? 0);
const log = process.env.TEST_STEPS ?? "";
const append = fs.appendFileSync;
let n = 0;
let inside = false;
const step = (name) => {
  if (inside || log === "") return;
  inside = true;
  n += 1;
  append(log, `${n} ${name}\n`);
  if (n === at) process.kill(process.pid, "SIGKILL");
  inside = false;
};

const SYNC = ["writeFile", "appendFile", "rename", "rm", "unlink", "mkdir", "link", "symlink"];
const NAMED = [
  [fs, SYNC.map((name) => `${name}Sync`)],
  [fsp, [...SYNC, "open"]],
];
for (const [from, names] of NAMED)
  for (const name of names) {
    const was = from[name];
    from[name] = function (...args) {
      step(`${name} ${String(args[0]).split("/").pop()}`);
      return was.apply(this, args);
    };
  }

const ONLY_READS = /^\s*(select|pragma)/iu;
const CHANGES = /insert|update|delete|begin|commit|rollback/iu;
const short = (sql) => sql.replace(/\s+/gu, " ").trim().slice(0, 60);

const { exec } = DatabaseSync.prototype;
DatabaseSync.prototype.exec = function (sql) {
  if (!ONLY_READS.test(sql)) step(`exec ${short(sql)}`);
  return exec.call(this, sql);
};
for (const name of ["run", "all", "get"]) {
  const was = StatementSync.prototype[name];
  StatementSync.prototype[name] = function (...args) {
    const sql = this.sourceSQL;
    if (/^\s*(insert|update|delete|begin|commit)/iu.test(sql)) step(`${name} ${short(sql)}`);
    return was.apply(this, args);
  };
}
syncBuiltinESMExports();

const over = (target, given) =>
  new Proxy(target, {
    get: (from, name) => {
      if (name in given) return given[name];
      const value = Reflect.get(from, name, from);
      return typeof value === "function" ? value.bind(from) : value;
    },
  });
const sqlOf = (query) => String(query?.sql ?? query);
/** Evolu's driver, each statement that changes something a step. */
globalThis.steppedEvolu = (driver) =>
  over(driver, {
    exec: (query) => {
      if (!ONLY_READS.test(sqlOf(query))) step(`evolu ${short(sqlOf(query))}`);
      return driver.exec(query);
    },
    prepare: (query) => {
      const statement = driver.prepare(query);
      // `evolu_skiplist_insert` writes, though it's a select.
      if (!CHANGES.test(sqlOf(query))) return statement;
      return over(statement, {
        exec: (...args) => {
          step(`evolu ${short(sqlOf(query))}`);
          return statement.exec(...args);
        },
      });
    },
  });
const DRIVER = "export const createNodeJsSqliteDriver =";
registerHooks({
  load: (url, context, next) => {
    const loaded = next(url, context);
    if (!url.endsWith("/@evolu/nodejs/dist/src/Sqlite.js")) return loaded;
    const source = String(loaded.source);
    if (!source.includes(DRIVER)) throw new Error("Evolu's driver isn't where it was");
    return {
      ...loaded,
      source: `${source.replace(DRIVER, "const unstepped =")}
export const createNodeJsSqliteDriver = (name, options) => async (run) => {
  const opened = await unstepped(name, options)(run);
  return opened.ok ? { ...opened, value: globalThis.steppedEvolu(opened.value) } : opened;
};`,
    };
  },
});
