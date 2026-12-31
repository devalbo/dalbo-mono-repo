import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import type { Words } from "#tests/helpers/written.ts";

/**
 * A small repo made to go against `code-smells`, written out for a test from its text here: were its source a file of ours, what's wrong
 * with it on purpose would be counted as ours (slice-057n).
 */

const APPROVED = {
  approvedBy: [
    {
      approver: "nobody",
      at: "2026-12-24T12:00:00.000Z",
      asked: "the fixture's own, never devalbo's",
      words: "yes",
    },
  ],
  rows: [
    { package: "packages/p", part: "src", smell: "cast", most: 1 },
    { package: "packages/p", part: "src", smell: "unknown", most: 1 },
  ],
};
/** Two of `unknown`, and a `let`. */
const TWICE = `export const twice = (times: readonly unknown[]): readonly unknown[] => {
  let both = times;
  both = [...both, ...times];
  return both;
};
`;
const FILES = {
  "code-smells.approved.json": JSON.stringify(APPROVED),
  "packages/p/package.json": `{ "name": "code-smells-fixture", "private": true }`,
  "packages/p/src/twice.ts": TWICE,
};

/** The repo's folder, and every file in it. */
interface SmellsRepo {
  readonly root: Words;
  readonly files: readonly Words[];
}

/** One made new. */
export const smellsRepo = (): SmellsRepo => {
  const root = realpathSync(tempFolder("dalbo-code-smells-"));
  for (const [path, text] of Object.entries(FILES)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return { root, files: Object.keys(FILES) };
};
