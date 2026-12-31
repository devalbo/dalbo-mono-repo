/**
 * Loaded before dalbo by `NODE_OPTIONS` (migrateStoppedSteps.ts): kills a `facts migrate` as it gets as far as `TEST_MIGRATE_AT` says, the first time it does. `TEST_MIGRATE_TOLD` is written as it's killed, so a run
 * that never got so far isn't taken for one that did. Each place is told by what's done to a file the contract names, and none by how the run is made:
 * - `once-it-had-kept-what-theyre-all-to-hold`: `dalbo-store-migrating.json` has just been put in its place, and no store is changed;
 * - `once-SQLite-was-only-brought-up`: SQLite has committed its tables as this dalbo has them, and each message is by its old id still;
 * - `once-SQLite-had-its-first-rows`: SQLite has committed the first messages by new ids;
 * - `once-the-JSON-store-had-its-rows`: its journal has gone, so its logs have the write whole;
 * - `once-the-first-version-was-written`: the config has just been put in its place, with a version that's new;
 * - `before-the-last-version-was-written`: it's about to be, with every store at one version;
 * - `once-the-last-version-was-written`: it has been, and the kept file is still there.
 */
import { existsSync, writeFileSync } from "node:fs";
import fsp from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import { DatabaseSync, StatementSync } from "node:sqlite";
import { type FilePath, filePathSchema, STORE_FILES } from "dalbo-facts";
import { z } from "zod";
import { storesAlone } from "./storesAlone.ts";

const {
  TEST_MIGRATE_AT: where = "",
  TEST_MIGRATE_TOLD: told = "",
  TEST_MIGRATE_IN: folder = "",
} = process.env;
const KEPT = "dalbo-store-migrating.json";
const CONFIG = "dalbo-store.json";
const JOURNAL = "journal.jsonl";

/** Written by the function as it was, so that being told is no step of the run's. */
const { writeFileSync: tell } = { writeFileSync };
const killedHere = (place: typeof where): void => {
  if (place !== where || !existsSync(join(folder, KEPT))) return;
  tell(told, where);
  process.kill(process.pid, "SIGKILL");
};

/** SQLite's tables, and the messages in it by their ids: what each of its two places is told by, whoever commits and however. */
const inSqlite = () => {
  using file = new DatabaseSync(join(folder, STORE_FILES.sqlite), { readOnly: true });
  const said = (asked: typeof where) => JSON.stringify(file.prepare(asked).all());
  return {
    tables: said("SELECT sql FROM sqlite_master ORDER BY name"),
    messages: said("SELECT id FROM slik_written ORDER BY id"),
  };
};
/** As it was when what they're all to hold had just been kept: read for its own two places alone, since it may be the one that's lost. */
const asKept = new Set<ReturnType<typeof inSqlite>>();
const committedInSqlite = (): void => {
  for (const was of asKept) {
    const now = inSqlite();
    if (now.messages !== was.messages) killedHere("once-SQLite-had-its-first-rows");
    else if (now.tables !== was.tables) killedHere("once-SQLite-was-only-brought-up");
  }
};
const COMMITS = /^commit;?$/iu;

/** Whether every store of the config at `path` is at one version: they were all older, or some were, so the last is what makes it so. */
const isTheLast = (path: FilePath): boolean => {
  const names = storesAlone(path).map(({ version }) => version.name);
  return new Set(names).size === 1;
};

fsp.rename = new Proxy(fsp.rename, {
  apply: async (rename, self, args: Parameters<typeof fsp.rename>) => {
    const [from, to] = args.map((path) => filePathSchema.parse(String(path)));
    const isConfig = to === join(folder, CONFIG);
    const last = isConfig && from !== undefined && isTheLast(from);
    if (last) killedHere("before-the-last-version-was-written");
    await Reflect.apply(rename, self, args);
    if (to === join(folder, KEPT)) {
      killedHere("once-it-had-kept-what-theyre-all-to-hold");
      if (where.includes("SQLite")) asKept.add(inSqlite());
    }
    if (last) killedHere("once-the-last-version-was-written");
    if (isConfig && !last) killedHere("once-the-first-version-was-written");
  },
});
fsp.rm = new Proxy(fsp.rm, {
  apply: async (remove, self, args: Parameters<typeof fsp.rm>) => {
    await Reflect.apply(remove, self, args);
    if (String(args[0]).endsWith(JOURNAL)) killedHere("once-the-JSON-store-had-its-rows");
  },
});
const execSchema = z.custom<DatabaseSync["exec"]>((given) => typeof given === "function");
const killedExec = new Proxy(execSchema.parse(Reflect.get(DatabaseSync.prototype, "exec")), {
  apply: (exec, self, args: Parameters<DatabaseSync["exec"]>) => {
    Reflect.apply(exec, self, args);
    if (COMMITS.test(args[0])) committedInSqlite();
  },
});
/** dalbo commits by `exec`, and Drizzle, which brings the tables up, by a statement. */
const runSchema = z.custom<StatementSync["run"]>((given) => typeof given === "function");
const killedRun = new Proxy(runSchema.parse(Reflect.get(StatementSync.prototype, "run")), {
  apply: (run, self: StatementSync, args: Parameters<StatementSync["run"]>) => {
    const ran = Reflect.apply(run, self, args);
    if (COMMITS.test(self.sourceSQL)) committedInSqlite();
    return ran;
  },
});
if (where !== "") {
  Reflect.set(DatabaseSync.prototype, "exec", killedExec);
  Reflect.set(StatementSync.prototype, "run", killedRun);
  syncBuiltinESMExports();
}
