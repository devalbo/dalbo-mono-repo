import fs from "node:fs";
import promises from "node:fs/promises";
import { registerHooks, syncBuiltinESMExports } from "node:module";
import { DatabaseSync, StatementSync } from "node:sqlite";
import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * Loaded before dalbo, by `--import`: counts each step of a writer, and kills it before the one it's told (slice-031e,
 * STRESS-04). A step is a file changed by `node:fs`, or a statement that changes something, by `node:sqlite` or by
 * Evolu's own driver, a compiled SQLite that goes by neither. `TEST_STEPS` names the file each step is written to, a
 * line each; `TEST_KILLED_AT` is the step it's killed before, or `TEST_KILLED_BEFORE` a pattern of what it does, for the
 * first that matches (slice-062g); with neither it only counts.
 */

const { TEST_STEPS: LOG = "", TEST_KILLED_AT = "0", TEST_KILLED_BEFORE } = process.env;
const KILLED_AT = Number(TEST_KILLED_AT);
/** One that matches nothing, where none's given. */
const KILLED_BEFORE = new RegExp(TEST_KILLED_BEFORE ?? "(?!)", "u");
const { appendFileSync } = fs;

/** What a call is given first, or what it does, in words: a path, a statement, or a query of Evolu's, by its `sql`. */
const wordsSchema = defaultBranded("StepWordsGiven", z.string()).schema();
type Words = Inferred<typeof wordsSchema>;
const saying = (what: z.input<typeof wordsSchema>): Words => wordsSchema.parse(what);
/** A query, as Evolu's driver is given it. */
const querySchema = z.union([
  wordsSchema,
  z.object({ sql: wordsSchema }).transform(({ sql }) => sql),
]);
type Query = z.input<typeof querySchema>;
/** What a call can be given first, in words. */
const givenSchema = z.union([
  querySchema,
  z.instanceof(URL).transform(({ href }) => saying(href)),
  z.instanceof(Uint8Array).transform((bytes) => saying(new TextDecoder().decode(bytes))),
  counted("an open file's number", z.number()).transform((file) => saying(String(file))),
]);
/** What a call is given: that, or how it's to be done. */
type Given =
  | z.input<typeof givenSchema>
  | fs.MakeDirectoryOptions
  | fs.RmOptions
  | Exclude<fs.WriteFileOptions, BufferEncoding>
  | undefined;

/** Every step taken, in order. */
const taken: Words[] = [];
/** One for each call that's being done: what Node calls to do it is no step of its own, nor is keeping count. */
const within: Words[] = [];

const whole = <T>(does: Words, run: () => T): T => {
  within.push(does);
  try {
    return run();
  } finally {
    within.pop();
  }
};

const step = (does: Words): void => {
  if (within.length > 0 || LOG === "") return;
  taken.push(does);
  whole(does, () => {
    appendFileSync(LOG, `${taken.length} ${does}\n`);
    if (taken.length === KILLED_AT || KILLED_BEFORE.test(does))
      process.kill(process.pid, "SIGKILL");
  });
};

/** A call as it's made: its first two arguments, and the statement it's of, where it's one's. */
interface Called {
  readonly first: Words;
  /** Null where it was given none, or `undefined`, which Node takes as none. */
  readonly second: Words | null;
  readonly statement: StatementSync | null;
}
/** What a call is a step of; null where it changes nothing. */
type Said = (called: Called) => Words | null;

const NOT_WORDS = wordsSchema.parse("(not words)");
/** Flags, for `open`; for another, bytes or a number as often, which are never turned into words. */
const secondIn = ([, second]: readonly Given[]): Words | null =>
  second === undefined ? null : (wordsSchema.safeParse(second).data ?? NOT_WORDS);

/** Evolu's driver, by what's counted of it: a query is its `sql` and its parameters. */
type Exec = (query: Query) => void;
interface EvoluStatement {
  readonly exec: Exec;
}
interface EvoluDriver {
  readonly exec: Exec;
  readonly prepare: (query: Query) => EvoluStatement;
}
/** Whatever has a call that's counted. */
type Counting =
  | typeof fs
  | typeof promises
  | DatabaseSync
  | StatementSync
  | EvoluDriver
  | EvoluStatement;
/** What a call gives back: handed on as it is, and never looked at. */
type Gave = ReturnType<StatementSync["all"]> | ReturnType<StatementSync["run"]> | undefined;
const callSchema = z.custom<(...args: readonly Given[]) => Gave>(
  (given) => typeof given === "function",
);

/** Puts `said` before each call of `from`'s `name`; one that has no such function throws. */
const stepping = <From extends Counting>(from: From, name: keyof From, said: Said): void => {
  const stepped = new Proxy(callSchema.parse(from[name]), {
    apply: (call, self: StatementSync, args: readonly Given[]) => {
      const does = said({
        first: givenSchema.safeParse(args[0]).data ?? NOT_WORDS,
        second: secondIn(args),
        statement: self instanceof StatementSync ? self : null,
      });
      if (does !== null) step(does);
      return whole(does ?? NOT_WORDS, () => Reflect.apply(call, self, args));
    },
  });
  Reflect.set(from, name, stepped);
};
const CHANGES_A_FILE = z.enum([
  "appendFile",
  "chmod",
  "copyFile",
  "cp",
  "link",
  "mkdir",
  "mkdtemp",
  "rename",
  "rm",
  "symlink",
  "truncate",
  "unlink",
  "utimes",
  "writeFile",
]).options;
const baseOf = (path: Words): Words => saying(path.split("/").at(-1) ?? "");
/** Opened to read, a file isn't changed. */
const opened: Said = ({ first, second }) =>
  second === null || second === "r" ? null : saying(`open ${baseOf(first)}`);

for (const name of CHANGES_A_FILE) {
  stepping(fs, `${name}Sync`, ({ first }) => saying(`${name}Sync ${baseOf(first)}`));
  stepping(promises, name, ({ first }) => saying(`${name} ${baseOf(first)}`));
}
stepping(fs, "openSync", opened);
stepping(promises, "open", opened);

const ONLY_READS = /^\s*(?:select|pragma)/iu;
const CHANGES = /insert|update|delete|begin|commit|rollback/iu;
const short = (sql: Words): Words => saying(sql.replaceAll(/\s+/gu, " ").trim().slice(0, 60));

stepping(DatabaseSync.prototype, "exec", ({ first: sql }) =>
  ONLY_READS.test(sql) ? null : saying(`exec ${short(sql)}`),
);
for (const name of z.enum(["run", "all", "get"]).options) {
  stepping(StatementSync.prototype, name, ({ statement }) => {
    const sql = saying(statement?.sourceSQL ?? "");
    return !ONLY_READS.test(sql) && CHANGES.test(sql) ? saying(`${name} ${short(sql)}`) : null;
  });
}
syncBuiltinESMExports();

/** The driver, as it's opened: each statement that changes something is a step. */
const steppedEvolu = (driver: EvoluDriver): EvoluDriver => {
  stepping(driver, "exec", ({ first: sql }) =>
    ONLY_READS.test(sql) ? null : saying(`evolu ${short(sql)}`),
  );
  const prepare = driver.prepare.bind(driver);
  const prepared: EvoluDriver["prepare"] = (query) => {
    const statement = prepare(query);
    const sql = querySchema.parse(query);
    // `evolu_skiplist_insert` writes, though it's a select.
    if (CHANGES.test(sql)) stepping(statement, "exec", () => saying(`evolu ${short(sql)}`));
    return statement;
  };
  Reflect.set(driver, "prepare", prepared);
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
