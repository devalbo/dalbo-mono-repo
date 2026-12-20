import { describe, expect, it } from "vitest";
import { joined } from "../../helpers/parts.ts";
import { scrubCheck } from "./checkFixtures.ts";
import { holding, LIST, naming, rowFor, type Scanned, SECRET_LINE, VALUE } from "./repoScanned.ts";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * slice-024, V6: `scrubCheck --row <file>:<line>`'s outcomes (Design 5), as far as the design says
 * them without what it prints (cl-rv1 msg 204, questions 4 and 5): its exits, each hash in full where
 * a row is printed, none where none is. Run with a `git` that fails, since a row asks git nothing.
 * `it.fails` until the build is brought in.
 */

const SPAWNS_MS = 60_000;

const OTHER = "0th3rK3yV4l";
const KEY_LINE = joined("-----BEGIN ", "RSA PRIVATE ", "KEY-----");

/** A folder holding `tracked`, its list holding `rows`, and a `git` that can't list anything. */
const folderWith = async (
  tracked: Readonly<Record<string, string>>,
  rows: readonly ReturnType<typeof rowFor>[] = [],
): Promise<Scanned> => {
  const scanned = await holding({ tracked }, "git can't");
  await writeFile(join(scanned.folder, LIST), JSON.stringify(rows));
  return scanned;
};

const row = (scanned: Scanned, at: string, allowed = true) =>
  scrubCheck(["--row", at, ...(allowed ? ["--allowed", LIST] : [])], scanned);

describe("slice-024, V6: --row prints a row for each different match (Design 5)", () => {
  it.fails(
    "one match: its hash whole, exit 0",
    async () => {
      const { code, said } = await row(
        await folderWith({ "a.md": `x\n${SECRET_LINE}\n` }),
        "a.md:2",
      );
      expect(code, said).toBe(0);
      expect(said).toContain(rowFor("a.md", VALUE).sha256);
      expect(said).not.toContain(VALUE);
    },
    SPAWNS_MS,
  );

  it.fails(
    "two different on the line: both; two equal: one",
    async () => {
      const text = `${SECRET_LINE} ${naming(OTHER)}\n${SECRET_LINE} ${joined("to", "ken=", VALUE)}\n`;
      const scanned = await folderWith({ "a.md": text });
      const two = await row(scanned, "a.md:1");
      expect(two.code, two.said).toBe(0);
      expect(two.said).toContain(rowFor("a.md", VALUE).sha256);
      expect(two.said).toContain(rowFor("a.md", OTHER).sha256);
      const one = await row(scanned, "a.md:2");
      expect(one.code, one.said).toBe(0);
      expect(one.said.split(rowFor("a.md", VALUE).sha256)).toHaveLength(2);
    },
    SPAWNS_MS,
  );
});

describe("slice-024, V6: --row and a match already allowed (Design 5)", () => {
  it.fails(
    "one already allowed: no row for it, its row's first 8 said; the other's row printed",
    async () => {
      const allowed = rowFor("a.md", VALUE);
      const scanned = await folderWith(
        { "a.md": `${SECRET_LINE}\n${SECRET_LINE} ${naming(OTHER)}\n` },
        [allowed],
      );
      const alone = await row(scanned, "a.md:1");
      expect(alone.code, alone.said).toBe(0);
      expect(alone.said).toContain(allowed.sha256.slice(0, 8));
      expect(alone.said).not.toContain(allowed.sha256);
      const beside = await row(scanned, "a.md:2");
      expect(beside.code, beside.said).toBe(0);
      expect(beside.said).toContain(rowFor("a.md", OTHER).sha256);
      expect(beside.said).not.toContain(allowed.sha256);
    },
    SPAWNS_MS,
  );
});

describe("slice-024, V6: --row refused (Design 5)", () => {
  it.fails.each([
    ["no match on the line", { "a.md": "clean\n" }, "a.md:1", 1],
    ["a private key's", { "a.md": `${KEY_LINE}\nMIIone\n` }, "a.md:1", 1],
    ["a test value's", { "p/tests/a.test.ts": SECRET_LINE }, "p/tests/a.test.ts:1", 1],
    [
      "a feature's",
      { "docs/dalbo/features/a.feature": SECRET_LINE },
      "docs/dalbo/features/a.feature:1",
      1,
    ],
    ["a file that isn't there", { "a.md": SECRET_LINE }, "b.md:1", 2],
  ])(
    "%s: no hash printed",
    async (_case, tracked, at, exit) => {
      const { code, said } = await row(await folderWith(tracked), at);
      expect(code, said).toBe(exit);
      expect(said).not.toMatch(/[0-9a-f]{64}/u);
      expect(said).not.toContain("usage:");
    },
    SPAWNS_MS,
  );

  it.fails(
    "without --allowed: exit 2",
    async () => {
      const { code, said } = await row(await folderWith({ "a.md": SECRET_LINE }), "a.md:1", false);
      expect(code, said).toBe(2);
      // Said as what's missing: today's usage refuses `--row` itself, never naming the list.
      expect(said).toContain("--allowed");
      expect(said).not.toMatch(/[0-9a-f]{64}/u);
    },
    SPAWNS_MS,
  );
});
