import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { secretsIn } from "../../../src/secrets/shapes.ts";
import { placeholdersIn } from "../../../src/secrets/withheld.ts";
import { leaked, SECRETS } from "../../property/secrets/secrets.ts";
import { holding, rowFor, scan } from "./repoScanned.ts";

/**
 * slice-024, V8: never the text, and no hash at a stop or an allowed match (Design 5): over every
 * secret on cl-rv1's list, each kind, a line a file. `it.fails` until the build is brought in.
 */

const SPAWNS_MS = 60_000;

/** Each secret's line, in a file of its own. */
const FILES = Object.fromEntries(
  SECRETS.map(({ words }, at) => [`s${String(at)}.md`, `${words.join(" ")}\n`]),
);

/** What the scrubber takes out of each file's line, as Design 3 hashes it. */
const MATCHES = Object.entries(FILES).flatMap(([file, text]) => {
  const line = text.trimEnd();
  return secretsIn(line, placeholdersIn(line)).map(({ start, end, kind }) => ({
    file,
    text: line.slice(start, end),
    kind,
  }));
});

const HASHES = MATCHES.map(({ text }) => createHash("sha256").update(text).digest("hex"));

/** No 8 characters running of any match's hash in what was said. */
const noHashIn = (said: string): void => {
  for (const hash of HASHES) {
    for (let at = 0; at + 8 <= hash.length; at += 1)
      expect(said).not.toContain(hash.slice(at, at + 8));
  }
};

describe("slice-024, V8: never the text (Design 5)", () => {
  it("every secret on the list is a match, so the check below reads each", () => {
    expect(new Set(MATCHES.map(({ file }) => file)).size).toBe(SECRETS.length);
  });

  it.fails(
    "each a stop: none of any secret said, nor its hash",
    async () => {
      const { code, said } = await scan(await holding({ tracked: FILES }));
      expect(code, said).toBe(1);
      expect(leaked(said, SECRETS), said).toBeNull();
      noHashIn(said);
      for (const file of Object.keys(FILES)) expect(said).toContain(`${file}:1`);
    },
    SPAWNS_MS,
  );

  it.fails(
    "each allowed but a key: none of any secret said, nor its hash",
    async () => {
      const rows = MATCHES.filter(({ kind }) => kind !== "a private key").map(({ file, text }) =>
        rowFor(file, text),
      );
      const { code, said } = await scan(await holding({ tracked: FILES }), rows);
      expect(code, said).toBe(1);
      expect(leaked(said, SECRETS), said).toBeNull();
      noHashIn(said);
    },
    SPAWNS_MS,
  );
});
