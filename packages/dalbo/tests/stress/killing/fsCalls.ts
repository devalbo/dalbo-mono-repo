import { join } from "node:path";
import { z } from "zod";

/**
 * Calls one function of `node:fs` that changes a file, in the folder it's given, which has a file `a`:
 * `node fsCalls.ts <folder> <from> <name>` (slice-031e, DAILY-01c). Run with the module that counts a writer's steps
 * loaded first, which must count it.
 */

const [folder = "", from = "", name = ""] = process.argv.slice(2);
const a = join(folder, "a");
const made = join(folder, "new");

/** What each is called with, by its name without `Sync`: one a package's `src/` takes that isn't here fails, so it's added. */
const GIVEN = {
  appendFile: [a, "x"],
  chmod: [a, 0o600],
  copyFile: [a, made],
  cp: [a, made],
  link: [a, made],
  mkdir: [made],
  mkdtemp: [made],
  open: [a, "w"],
  rename: [a, made],
  rm: [a],
  symlink: [a, made],
  truncate: [a],
  unlink: [a],
  utimes: [a, 1, 1],
  writeFile: [a, "x"],
};
const callSchema = z.instanceof(Function);
/** What `open` gives, which is closed after; a number, from `openSync`, goes with the process. */
const closedAfterSchema = z.looseObject({ close: callSchema });
const closable = z.custom<AsyncDisposable>((gave) => closedAfterSchema.safeParse(gave).success);

const given = new Map(Object.entries(GIVEN)).get(name.replace(/Sync$/u, ""));
const moduleSchema = z.looseObject({});
const imported: Parameters<typeof moduleSchema.parse>[0] = await import(from);
const module = moduleSchema.parse(imported);
const call = callSchema.safeParse(module[name]);
if (given === undefined || !call.success)
  throw new Error(`fsCalls.ts doesn't say how ${from} ${name} is called`);
const opened: Parameters<typeof closable.safeParse>[0] = await Reflect.apply(
  call.data,
  undefined,
  given,
);
const gave = closable.safeParse(opened);
if (gave.success) await gave.data[Symbol.asyncDispose]();
