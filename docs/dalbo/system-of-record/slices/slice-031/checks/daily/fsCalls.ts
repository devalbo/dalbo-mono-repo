import { join } from "node:path";

/**
 * Calls one function of `node:fs` that changes a file, in the folder it's given, which has a file `a`:
 * `node fsCalls.ts <folder> <from> <name>` (slice-031e, DAILY-01c). Run with the module that counts a writer's steps
 * loaded first, which must count it.
 */

const [folder = "", from = "", name = ""] = process.argv.slice(2);
const a = join(folder, "a");
const made = join(folder, "new");

/** What each is called with, by its name without `Sync`: one a package's `src/` takes that isn't here fails, so it's added. */
const GIVEN: Readonly<Record<string, readonly unknown[]>> = {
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
/** Part of what Node gave, whose type only the name says. */
const partOf = (whole: unknown, part: string): unknown =>
  typeof whole === "object" && whole !== null ? Reflect.get(whole, part) : undefined;

const given = GIVEN[name.replace(/Sync$/u, "")];
const fs: unknown = await import(from);
const call: unknown = partOf(fs, name);
if (given === undefined || typeof call !== "function")
  throw new Error(`fsCalls.ts doesn't say how ${from} ${name} is called`);
const gave: unknown = await Reflect.apply(call, undefined, given);
const close: unknown = partOf(gave, "close");
if (typeof close === "function") await Reflect.apply(close, gave, []);
