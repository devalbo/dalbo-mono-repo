#!/usr/bin/env node
// Looks for secrets kept the old way (slice-012a, Design 4, before), in the files it's named and
// nothing else: `node packages/dalbo/bin/scrubCheck.ts [<export zip>] [--pending <file>…] [--text
// <file>…]`. It prints the rows read by kind and by file, and each row it would change, by where it
// is and never by what's in it; with text files alone, no export, the files counted (slice-022c,
// Design 4: test values and a push's changed files). Exits 0 when it read and would change nothing,
// 1 when it would change some, 2 when it can't read what it was given, or was given nothing.
import { readFileSync } from "node:fs";
import { filePathSchema, fileTextSchema } from "../src/adapters/ports.ts";
import { checkOf, exitOf, type Given } from "../src/secrets/check.ts";

const USAGE = "usage: scrubCheck.ts [<export zip>] [--pending <file>…] [--text <file>…]";

/** A file's text, or null when it can't be read. */
const given = (path: string): Given => {
  const file = filePathSchema.parse(path);
  try {
    return { file, text: fileTextSchema.parse(readFileSync(path, "utf8")) };
  } catch {
    return { file, text: null };
  }
};

const pending: Given[] = [];
const texts: Given[] = [];
let zipPath: string | null = null;
let into: Given[] | null = null;
let wrong = false;
for (const [at, arg] of process.argv.slice(2).entries()) {
  if (arg === "--pending" || arg === "--text") into = arg === "--pending" ? pending : texts;
  else if (arg.startsWith("-")) wrong = true;
  else if (into !== null) into.push(given(arg));
  else if (at === 0) zipPath = arg;
  else wrong = true;
}
if (wrong || (zipPath === null && pending.length === 0 && texts.length === 0)) {
  console.error(USAGE);
  process.exit(2);
}

let zip: Uint8Array | null = null;
try {
  if (zipPath !== null) zip = readFileSync(zipPath);
} catch {
  console.error(`scrubCheck: ${zipPath ?? ""} can't be read`);
  process.exit(2);
}
const checked = checkOf(zip, pending, texts);
if (checked.is === "refused") console.error(`scrubCheck: ${checked.why}`);
else console.log(checked.lines.join("\n"));
process.exit(exitOf(checked));
