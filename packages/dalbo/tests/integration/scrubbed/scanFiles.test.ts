import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fileIn, scrubCheck } from "./checkFixtures.ts";
import { holding, LIST, rowFor, scan, SECRET_LINE, VALUE } from "./repoScanned.ts";

/**
 * slice-024, V1 to V3 and V9: which files `scrubCheck --repo` reads (Designs 2 and 8), and that an
 * empty read never passes for a clean one; and a run by hand over a file, which reads no list
 * (Design 3). `it.fails` until the build is brought in, then each seen to fail on its faults.
 */

const SPAWNS_MS = 60_000;

/** A file whose second line is the secret. */
const LEAKING = `a first line\n${SECRET_LINE}\n`;
const CLEAN = "a first line\nand a second\n";

describe("slice-024, V1: the files it reads (Designs 2 and 8)", () => {
  it.fails(
    "every file git tracks or would add, wherever it is: a stop each, by file and line",
    async () => {
      const tracked = {
        "src/a.ts": LEAKING,
        ".github/workflows/x.yml": LEAKING,
        LICENSE: LEAKING,
        "docs/guide/concepts.md": LEAKING,
        "docs/changelog/2026-12-20.md": LEAKING,
        // Named nearly as what's left out, and not left out.
        "archived/a.md": LEAKING,
        "docs/dalbo/system-of-records/a.md": LEAKING,
      };
      const added = { "src/new.ts": LEAKING };
      const { code, said } = await scan(await holding({ tracked, added }));
      expect(code, said).toBe(1);
      for (const name of Object.keys({ ...tracked, ...added })) expect(said).toContain(`${name}:2`);
    },
    SPAWNS_MS,
  );

  it.fails(
    "neither of the archives, nor a file git ignores",
    async () => {
      const { code, said } = await scan(
        await holding({
          tracked: {
            "README.md": CLEAN,
            "archive/a.md": LEAKING,
            "docs/dalbo/system-of-record/a.md": LEAKING,
          },
          ignored: { ".env": LEAKING },
        }),
      );
      expect(code, said).toBe(0);
      expect(said).not.toMatch(/archive\/a\.md|system-of-record\/a\.md|\.env/u);
    },
    SPAWNS_MS,
  );
});

describe("slice-024, V2: a name git would quote (Design 2)", () => {
  it.fails.each(["café.txt", 'a "quoted" name.md', "docs/guide/é/à.md"])(
    "%s is read, and never counted as gone",
    async (name) => {
      const { code, said } = await scan(
        await holding({ tracked: { "README.md": CLEAN, [name]: LEAKING } }),
      );
      expect(code, said).toBe(1);
      expect(said).toContain(`${name}:2`);
      expect(said).not.toMatch(/\d+ gone/u);
    },
    SPAWNS_MS,
  );
});

describe("slice-024, V3: what's left out, and an empty read (Designs 2 and 6)", () => {
  it.fails(
    "an empty file and one that's gone are left out and counted, beside one that's read",
    async () => {
      const { code, said } = await scan(
        await holding({ tracked: { "README.md": CLEAN, "empty.md": "" }, gone: ["gone.md"] }),
      );
      expect(code, said).toBe(0);
      expect(said).toContain("left out: 1 empty, 1 gone");
    },
    SPAWNS_MS,
  );

  it.fails(
    "bytes that aren't text are read as text, and a secret among them is a stop",
    async () => {
      const bytes = Buffer.concat([
        Buffer.from([0, 255, 254, 10]),
        Buffer.from(SECRET_LINE),
        Buffer.from([10, 0, 200]),
      ]);
      const { code, said } = await scan(await holding({ tracked: { "a.bin": bytes } }));
      expect(code, said).toBe(1);
      expect(said).toContain("a.bin:2");
    },
    SPAWNS_MS,
  );
});

describe("slice-024, V3: what it can't read is never a pass (Designs 2 and 6)", () => {
  it.fails(
    "git failing",
    async () => {
      const { code, said } = await scan(
        await holding({ tracked: { "README.md": CLEAN } }, "git can't"),
      );
      expect(code, said).toBe(2);
      expect(said).toMatch(/git/u);
      expect(said).not.toContain("usage:");
    },
    SPAWNS_MS,
  );

  it.fails.each([
    ["nothing listed", {}],
    ["all empty", { tracked: { "a.md": "", "b.md": "" } }],
    ["all gone", { gone: ["a.md"] }],
    ["all left out", { tracked: { "archive/a.md": CLEAN } }],
  ])(
    "no file to read: %s",
    async (_case, files) => {
      const { code, said } = await scan(await holding(files));
      expect(code, said).toBe(2);
      expect(said).not.toContain("usage:");
    },
    SPAWNS_MS,
  );

  it.fails(
    "a file that's there and can't be read, named",
    async () => {
      const { code, said } = await scan(
        await holding({ tracked: { "README.md": CLEAN }, unreadable: ["odd.md"] }),
      );
      expect(code, said).toBe(2);
      expect(said).toContain("odd.md");
    },
    SPAWNS_MS,
  );
});

describe("slice-024, V9: a file given by hand, no export (Design 3)", () => {
  it(
    "is judged with no list read, though the approved one is there and allows its match",
    async () => {
      const scanned = await holding({ tracked: {} });
      const file = await fileIn(scanned.folder, "a.md", LEAKING);
      await fileIn(
        scanned.folder,
        LIST,
        JSON.stringify([rowFor("a.md", VALUE), rowFor(file, VALUE)]),
      );
      for (const given of ["a.md", file]) {
        const { code, said } = await scrubCheck(["--text", given], scanned);
        expect(code, said).toBe(1);
        expect(said).toContain("a.md:2");
        expect(said).not.toContain(VALUE);
      }
      const clean = await fileIn(scanned.folder, "b.md", CLEAN);
      const none = await scrubCheck(["--text", clean], scanned);
      expect(none.code, none.said).toBe(0);
      const gone = await scrubCheck(["--text", join(scanned.folder, "c.md")], scanned);
      expect(gone.code, gone.said).toBe(2);
    },
    SPAWNS_MS,
  );
});
