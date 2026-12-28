import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { known } from "#src/workspace/shipped/launcher/fits.ts";
import type { Look } from "#src/workspace/shipped/launcher/here.ts";

/** What `bin/here.ts` and `bin/use.ts` start from (slice-045d): `node:` alone, and what loads `node:` alone, so neither needs an install. */

/** The checkout this file is in. */
export const [THIS_FOLDER = process.exit(1)] = known(
  "path",
  resolve(import.meta.dirname, "..", "..", ".."),
);
const { DALBO_CLANKER } = process.env;
export const [RUNNER = null] = known("agent", DALBO_CLANKER);

/** What `read` gives, or null where the file isn't there or can't be read. */
const orNull = <Read>(read: () => Read): Read | null => {
  try {
    return read();
  } catch {
    return null;
  }
};

export const FILES: Look = {
  isFolder: (path) => orNull(() => statSync(path).isDirectory()) === true,
  textOf: (path) =>
    known(
      "text",
      orNull(() => readFileSync(path, "utf8")),
    ).at(0) ?? null,
};
