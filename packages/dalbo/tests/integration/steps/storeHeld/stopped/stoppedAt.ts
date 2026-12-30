/**
 * Loaded before dalbo by `NODE_OPTIONS` (stoppedSteps.ts): stops it as its write gets as far as `TEST_STOPPED_AT` says, the first time it does. It's killed there,
 * or with `TEST_STOPPED_GO` named, held till that file is there. `TEST_STOPPED_TOLD` is written as it stops, so a write that never got so far isn't taken for one that did.
 * Each place is told by what a store does itself, and none by the notes, so these hold however the notes are made:
 * - `before-any-store-had-it`: the JSON store is about to write its journal, the first file of a write;
 * - `once-the-JSON-store-alone-had-it`: its journal is gone, so its logs have the write whole, and Evolu and SQLite have none of it;
 * - `once-every-store-but-SQLite-had-it`: SQLite is about to commit, the last store to have it;
 * - `before-SQLite-kept-it`, where it's alone: its rows are written and not committed, and its lock's note is still there, which goes just before the COMMIT;
 * - `once-every-store-had-it`: it has committed, so every store has it;
 * - `as-it-wrote-its-pages`: it has the folder's lock while it has the pages'.
 */
import { existsSync, writeFileSync } from "node:fs";
import fsp from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { z } from "zod";

const {
  TEST_STOPPED_AT: where = "",
  TEST_STOPPED_TOLD: told = "",
  TEST_STOPPED_GO: go = "",
} = process.env;
/** Something to wait on, that nothing wakes. */
const NEVER_WOKEN = new Int32Array(new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT));

/** Written by the function as it was, so that being told is no step of the write's. */
const { writeFileSync: tell } = { writeFileSync };

const stopHere = (): void => {
  if (existsSync(told)) return;
  tell(told, where);
  if (go === "") process.kill(process.pid, "SIGKILL");
  while (!existsSync(go)) Atomics.wait(NEVER_WOKEN, 0, 0, 10);
};

/** What a call is given first, where that's a path's words. */
const pathIn = (path: Parameters<typeof fsp.writeFile>[0]) =>
  typeof path === "string" ? path : "";

const JOURNAL = "journal.jsonl";
const HAS_FOLDER = "dalbo-store.lock.holder.json";
const HAS_PAGES = "dalbo-pages.lock.holder.json";

fsp.writeFile = new Proxy(fsp.writeFile, {
  apply: async (write, self, args: Parameters<typeof fsp.writeFile>) => {
    const path = pathIn(args[0]);
    if (where === "before-any-store-had-it" && path.includes(JOURNAL)) stopHere();
    await Reflect.apply(write, self, args);
    const hasBoth = path.endsWith(HAS_FOLDER) && existsSync(join(dirname(path), HAS_PAGES));
    if (where === "as-it-wrote-its-pages" && hasBoth) stopHere();
  },
});
fsp.rm = new Proxy(fsp.rm, {
  apply: async (remove, self, args: Parameters<typeof fsp.rm>) => {
    await Reflect.apply(remove, self, args);
    if (where === "once-the-JSON-store-alone-had-it" && pathIn(args[0]).endsWith(JOURNAL))
      stopHere();
  },
});
const execSchema = z.custom<DatabaseSync["exec"]>((given) => typeof given === "function");
const stoppedExec = new Proxy(execSchema.parse(Reflect.get(DatabaseSync.prototype, "exec")), {
  apply: (exec, self, args: Parameters<DatabaseSync["exec"]>) => {
    const [sql] = args;
    if (where === "once-every-store-but-SQLite-had-it" && sql === "COMMIT") stopHere();
    if (where === "before-SQLite-kept-it" && sql.startsWith("RELEASE")) stopHere();
    Reflect.apply(exec, self, args);
    if (where === "once-every-store-had-it" && sql === "COMMIT") stopHere();
  },
});
if (where !== "") {
  Reflect.set(DatabaseSync.prototype, "exec", stoppedExec);
  syncBuiltinESMExports();
}
