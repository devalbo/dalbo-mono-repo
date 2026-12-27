import fs from "node:fs";
import promises from "node:fs/promises";
import { registerHooks, syncBuiltinESMExports } from "node:module";
import { DatabaseSync, StatementSync } from "node:sqlite";

/**
 * Loaded before dalbo, by `--import`: counts each step of a writer, and kills it before the one it's told (slice-031e,
 * STRESS-04). A step is a file changed by `node:fs`, or a statement that changes something, by `node:sqlite` or by
 * Evolu's own driver, a compiled SQLite that goes by neither. `TEST_STEPS` names the file each step is written to, a
 * line each; `TEST_KILLED_AT` is the step it's killed before, and with none it only counts.
 */

const LOG = process.env["TEST_STEPS"] ?? "";
const KILLED_AT = Number(process.env["TEST_KILLED_AT"] ?? 0);
const { appendFileSync } = fs;

let taken = 0;
/** Within a step already: what Node calls to do it is no step of its own, nor is keeping count. */
let within = false;

const whole = <T>(run: () => T): T => {
  const was = within;
  within = true;
  try {
    return run();
  } finally {
    within = was;
  }
};

const step = (does: string): void => {
  if (within || LOG === "") return;
  taken += 1;
  whole(() => {
    appendFileSync(LOG, `${taken} ${does}\n`);
    if (taken === KILLED_AT) process.kill(process.pid, "SIGKILL");
  });
};

/** Puts `said` before each call of `from`'s `name`: what it's a step of, or null where it changes nothing. */
const counted = (
  from: object,
  name: string,
  said: (args: readonly unknown[], self: unknown) => string | null,
): void => {
  const was: unknown = Reflect.get(from, name);
  if (typeof was !== "function") throw new TypeError(`there's no ${name} to count`);
  Reflect.set(from, name, function (this: unknown, ...args: unknown[]): unknown {
    const does = said(args, this);
    if (does !== null) step(does);
    return whole((): unknown => Reflect.apply(was, this, args));
  });
};

const CHANGES_A_FILE =
  "appendFile chmod copyFile cp link mkdir mkdtemp rename rm symlink truncate unlink utimes writeFile".split(
    " ",
  );
const baseOf = (path: unknown): string => String(path).split("/").at(-1) ?? "";
/** Opened to read, a file isn't changed. */
const opened = ([path, flags]: readonly unknown[]): string | null =>
  flags === undefined || flags === "r" ? null : `open ${baseOf(path)}`;

for (const name of CHANGES_A_FILE) {
  counted(fs, `${name}Sync`, ([path]) => `${name}Sync ${baseOf(path)}`);
  counted(promises, name, ([path]) => `${name} ${baseOf(path)}`);
}
counted(fs, "openSync", opened);
counted(promises, "open", opened);

const ONLY_READS = /^\s*(?:select|pragma)/iu;
const CHANGES = /insert|update|delete|begin|commit|rollback/iu;
const short = (sql: string): string => sql.replaceAll(/\s+/gu, " ").trim().slice(0, 60);

counted(DatabaseSync.prototype, "exec", ([sql]) =>
  ONLY_READS.test(String(sql)) ? null : `exec ${short(String(sql))}`,
);
for (const name of ["run", "all", "get"]) {
  counted(StatementSync.prototype, name, (_args, self) => {
    const sql = self instanceof StatementSync ? self.sourceSQL : "";
    return !ONLY_READS.test(sql) && CHANGES.test(sql) ? `${name} ${short(sql)}` : null;
  });
}
syncBuiltinESMExports();

/** `query`'s words, as Evolu's driver is given it. */
const sqlOf = (query: unknown): string =>
  typeof query === "object" && query !== null ? String(Reflect.get(query, "sql")) : String(query);

/** Evolu's driver, as it's opened: each statement that changes something is a step. */
const steppedEvolu = (driver: object): object => {
  counted(driver, "exec", ([query]) =>
    ONLY_READS.test(sqlOf(query)) ? null : `evolu ${short(sqlOf(query))}`,
  );
  const prepare: unknown = Reflect.get(driver, "prepare");
  if (typeof prepare !== "function") throw new TypeError("Evolu's driver prepares nothing");
  Reflect.set(driver, "prepare", (query: unknown): unknown => {
    const statement: unknown = Reflect.apply(prepare, driver, [query]);
    // `evolu_skiplist_insert` writes, though it's a select.
    if (typeof statement === "object" && statement !== null && CHANGES.test(sqlOf(query)))
      counted(statement, "exec", () => `evolu ${short(sqlOf(query))}`);
    return statement;
  });
  return driver;
};
Reflect.set(globalThis, "steppedEvolu", steppedEvolu);

const DRIVER = "export const createNodeJsSqliteDriver =";
registerHooks({
  load: (url, context, next) => {
    const loaded = next(url, context);
    if (!url.endsWith("/@evolu/nodejs/dist/src/Sqlite.js")) return loaded;
    const { source: given } = loaded;
    const source = typeof given === "string" ? given : new TextDecoder().decode(given ?? undefined);
    if (!source.includes(DRIVER)) throw new Error("Evolu's driver isn't where it was");
    return {
      ...loaded,
      source: `${source.replace(DRIVER, "const unstepped =")}
export const createNodeJsSqliteDriver = (name, options) => async (run) => {
  const opened = await unstepped(name, options)(run);
  return opened.ok
    ? { ...opened, value: globalThis.steppedEvolu({ ...opened.value }) }
    : opened;
};`,
    };
  },
});
