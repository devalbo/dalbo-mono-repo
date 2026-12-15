#!/usr/bin/env node
// Looks for secrets kept the old way (slice-012a, Design 4, before), in the files it's named and
// nothing else: `node packages/dalbo/bin/scrubCheck.ts <export zip> [--pending <file>]… [--text
// <file>]…`. It prints the rows read by kind and by file, and each row it would change, by where it
// is and never by what's in it. Exits 0 when it read rows and would change none, 1 when it would
// change some, 2 when it can't read what it was given. Run by cl-ops1's block just before a JSON
// store is added to the shared store.
import { readFileSync } from "node:fs";
import { filePathSchema, fileTextSchema } from "../src/adapters/ports.ts";
import { checkOf, exitOf, type Given } from "../src/secrets/check.ts";

const USAGE = "usage: scrubCheck.ts <export zip> [--pending <file>]… [--text <file>]…";

/** A file's text, or null when it can't be read. */
const given = (path: string): Given => {
  const file = filePathSchema.parse(path);
  try {
    return { file, text: fileTextSchema.parse(readFileSync(path, "utf8")) };
  } catch {
    return { file, text: null };
  }
};

const [zipPath, ...rest] = process.argv.slice(2);
const pending: Given[] = [];
const texts: Given[] = [];
let wrong = zipPath === undefined || zipPath.startsWith("-");
for (let at = 0; at < rest.length; at += 2) {
  const [flag, path] = [rest[at], rest[at + 1]];
  if (path === undefined || (flag !== "--pending" && flag !== "--text")) wrong = true;
  else (flag === "--pending" ? pending : texts).push(given(path));
}

let zip: Uint8Array | null = null;
try {
  if (!wrong && zipPath !== undefined) zip = readFileSync(zipPath);
} catch {
  console.error(`scrubCheck: ${zipPath ?? ""} can't be read`);
  process.exit(2);
}
if (wrong || zip === null) {
  console.error(USAGE);
  process.exit(2);
}
const checked = checkOf(zip, pending, texts);
if (checked.is === "refused") console.error(`scrubCheck: ${checked.why}`);
else console.log(checked.lines.join("\n"));
process.exit(exitOf(checked));
