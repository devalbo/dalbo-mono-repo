import { describe, expect, it } from "vitest";
import { withheldAs } from "../../../src/secrets/withheld.ts";
import { joined } from "../../helpers/parts.ts";
import { holding, naming, rowFor, scan, SECRET_LINE, VALUE } from "./repoScanned.ts";

/**
 * slice-024, V4 and V5: a match devalbo has accepted passes while its text is unchanged, and only
 * there; and a row the list may not hold is refused (Designs 3 and 9). `it.fails` until the build is
 * brought in, then each seen to fail on its faults.
 */

const SPAWNS_MS = 60_000;

const OTHER = "0th3rK3yV4l";
const ROW = rowFor("a.md", VALUE);

/** A private key's first line, all the scrubber takes when a line is judged alone. */
const KEY_LINE = joined("-----BEGIN ", "RSA PRIVATE ", "KEY-----");

describe("slice-024, V4: a match with its row passes (Design 3)", () => {
  it.fails.each([
    ["where it was accepted", `${SECRET_LINE}\n`, 1],
    ["its line moved, and the rest of it changed", `new\n\nsee ${SECRET_LINE} now\n`, 3],
    ["twice in its file", `${SECRET_LINE}\n\n${SECRET_LINE}\n`, 3],
    ["after another name", `${SECRET_LINE}\n${joined("to", "ken=", VALUE)}\n`, 2],
  ])(
    "%s: exit 0, and said as allowed, by file and line",
    async (_case, text, line) => {
      const { code, said } = await scan(await holding({ tracked: { "a.md": text } }), [ROW]);
      expect(code, said).toBe(0);
      expect(said).toMatch(/allowed/u);
      expect(said).toContain(`a.md:${String(line)}`);
    },
    SPAWNS_MS,
  );

  it.fails(
    "the scrubber's own words for a secret it took out are no match, and need no row",
    async () => {
      const text = `${naming(withheldAs("a named secret"))}\n`;
      const { code, said } = await scan(await holding({ tracked: { "a.md": text } }));
      expect(code, said).toBe(0);
    },
    SPAWNS_MS,
  );
});

describe("slice-024, V4: a row passes its own match alone (Design 3)", () => {
  it.fails.each([
    ["its text changed by a character", { "a.md": `${SECRET_LINE}\n${SECRET_LINE}x\n` }, "a.md:2"],
    ["in another file", { "a.md": SECRET_LINE, "b.md": SECRET_LINE }, "b.md:1"],
    ["another on its line", { "a.md": `${SECRET_LINE} ${naming(OTHER)}\n` }, "a.md:1"],
  ])(
    "%s: a stop",
    async (_case, tracked, place) => {
      const { code, said } = await scan(await holding({ tracked }), [ROW]);
      expect(code, said).toBe(1);
      expect(said).toContain(place);
      // The row itself is good, so what's refused is the match.
      expect(said).not.toContain(ROW.sha256.slice(0, 8));
    },
    SPAWNS_MS,
  );
});

describe("slice-024, V5: a row refused, by its file and its hash's first 8 (Designs 3 and 9)", () => {
  const tracked = { "a.md": `${SECRET_LINE}\n` };
  it.fails.each([
    ["its match gone", { "a.md": "clean\n" }, [ROW], ROW],
    ["its file gone", { "b.md": "clean\n" }, [ROW], ROW],
    [
      "its file left out of the scan",
      { ...tracked, "archive/a.md": SECRET_LINE },
      [ROW, rowFor("archive/a.md", VALUE)],
      rowFor("archive/a.md", VALUE),
    ],
    ["listed twice", tracked, [ROW, { ...ROW, why: "another why" }], ROW],
    [
      "a private key's, two keys sharing its line",
      { "a.md": `${KEY_LINE}\nMIIone\n${KEY_LINE}\nMIItwo\n` },
      [rowFor("a.md", KEY_LINE)],
      rowFor("a.md", KEY_LINE),
    ],
    [
      "a test value's",
      { "packages/p/tests/unit/a.test.ts": SECRET_LINE },
      [rowFor("packages/p/tests/unit/a.test.ts", VALUE)],
      rowFor("packages/p/tests/unit/a.test.ts", VALUE),
    ],
    [
      "a feature's",
      { "docs/dalbo/features/a.feature": SECRET_LINE },
      [rowFor("docs/dalbo/features/a.feature", VALUE)],
      rowFor("docs/dalbo/features/a.feature", VALUE),
    ],
  ])(
    "%s: exit 1",
    async (_case, files, rows, refused) => {
      const { code, said } = await scan(await holding({ tracked: files }), rows);
      expect(code, said).toBe(1);
      const named = said
        .split("\n")
        .filter((line) => line.includes(refused.file) && line.includes(refused.sha256.slice(0, 8)));
      expect(named, said).not.toEqual([]);
      expect(said).not.toContain(refused.sha256);
    },
    SPAWNS_MS,
  );
});

describe("slice-024, V5: a list that can't be used (Design 3)", () => {
  it.fails.each([
    ["not JSON", "[{"],
    ["not a list of rows", '{ "approved": true }'],
    ["a row with no approval", JSON.stringify([{ file: ROW.file, sha256: ROW.sha256 }])],
    ["a hash that isn't one", JSON.stringify([{ ...ROW, sha256: "4p1K" }])],
  ])(
    "%s: exit 2, the list named",
    async (_case, list) => {
      const { code, said } = await scan(
        await holding({ tracked: { "a.md": `${SECRET_LINE}\n` } }),
        list,
      );
      expect(code, said).toBe(2);
      expect(said).toContain("secrets-scan-allowed.approved.json");
      expect(said).not.toContain("usage:");
    },
    SPAWNS_MS,
  );
});
