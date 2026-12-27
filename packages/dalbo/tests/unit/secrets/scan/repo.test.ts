import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { repoScan } from "../../../../src/secrets/scan/repo.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";
import { fakeScan, hashOf, LIST, listOf, rowOf } from "./fakeScan.ts";

/** The secrets scan over the repo, and its list of accepted matches (slice-024, Designs 2, 3, 7, 9). */

const RELAY = wsAt("localhost:4000/");
const OTHER = wsAt("localhost:5000/");
const NAMED = joined("p", "assword: x");
const keyOf = (body: "AAAA" | "BBBB") =>
  [joined("-----BEGIN ", "PRIVATE KEY-----"), body, joined("-----END ", "PRIVATE KEY-----")].join(
    "\n",
  );
/** What a scan counts: how many of a kind in a file, allowed or not. */
const ONE_RELAY = { of: "a relay address", in: "a.md", many: 1, needsApproval: true };
const BEGIN = joined("-----BEGIN ", "PRIVATE KEY-----");

describe("repoScan, the files read (Design 2)", () => {
  it("counts the files read, with nothing to stop on, and exits 0", async () => {
    expect(await repoScan(fakeScan({ "a.ts": "a line", "b.ts": "another" }), null)).toEqual({
      lines: ["2 files read", "nothing it would change"],
      counts: [],
      exit: 0,
    });
  });

  it("leaves out and counts an empty file and one gone from the working copy", async () => {
    const ports = fakeScan({ "a.ts": "a line", "empty.ts": "" }, ["a.ts", "empty.ts", "gone.ts"]);
    expect(await repoScan(ports, null)).toEqual({
      lines: ["1 files read", "left out: 1 empty, 1 gone", "nothing it would change"],
      counts: [],
      exit: 0,
    });
  });

  it("stops on a secret in a file whose name is outside ASCII, never counting it gone", async () => {
    const scan = await repoScan(fakeScan({ "café.txt": `see ${RELAY}` }), null);
    expect(scan).toEqual({
      lines: ["1 files read", "it would change 1:", "  café.txt:1: a relay address"],
      counts: [{ of: "a relay address", in: "café.txt", many: 1, needsApproval: true }],
      exit: 1,
    });
  });

  it("names a stop by file, line and kind, a line each, never its text or its hash", async () => {
    const text = `clean\n${RELAY} and ${OTHER}, ${NAMED}`;
    const scan = await repoScan(fakeScan({ "a.md": text }), null);
    expect(scan.lines).toEqual([
      "1 files read",
      "it would change 2:",
      "  a.md:2: a relay address",
      "  a.md:2: a named secret",
    ]);
    const said = scan.lines.join("\n");
    expect(said).not.toContain("localhost");
    expect(said).not.toContain((await hashOf(RELAY)).slice(0, 8));
  });

  it("doesn't stop on the words already put in a secret's place", async () => {
    const placeholder = `${joined("t", "oken=")}<withheld: a token>`;
    expect((await repoScan(fakeScan({ "a.md": placeholder }), null)).exit).toBe(0);
  });
});

describe("repoScan, what it counts (slice-023h)", () => {
  it("is each kind in each file, two on a line both, and says nothing of what was matched", async () => {
    // Arrange
    const files = { "b.md": RELAY, "a.md": `${RELAY} ${RELAY}, ${NAMED}\n${OTHER}` };

    // Act
    const { counts } = await repoScan(fakeScan(files), null);

    // Assert
    expect(counts.map(({ of, in: file, many }) => [of, file, many])).toStrictEqual([
      ["a named secret", "a.md", 1],
      ["a relay address", "a.md", 3],
      ["a relay address", "b.md", 1],
    ]);
    expect(JSON.stringify(counts)).not.toContain("localhost");
  });
});

describe("repoScan, what it can't read (Design 2)", () => {
  it.each([
    ["git fails", fakeScan({ "a.ts": "a" }, null), "git couldn't list the repo's files"],
    ["a file can't be read", fakeScan({ "a.ts": "a", "b.ts": null }), "b.ts can't be read"],
    ["git lists nothing", fakeScan({}), "no file to read, so nothing was looked at"],
    [
      "every file is empty or gone",
      fakeScan({ "a.ts": "" }, ["a.ts", "b.ts"]),
      "no file to read, so nothing was looked at",
    ],
    [
      "a name isn't UTF-8, so the file can't be found by it",
      fakeScan({ "a.ts": "a" }, ["a.ts", "caf\uFFFD.txt"]),
      "caf\uFFFD.txt can't be read",
    ],
  ])("exits 2 when %s", async (_, ports, why) => {
    expect(await repoScan(ports, null)).toEqual({
      lines: [`scrubCheck: ${why}`],
      exit: 2,
      counts: [],
    });
  });
});

describe("repoScan, a match accepted (Design 3)", () => {
  it("passes a match with a row, counted as allowed by file and line", async () => {
    const list = listOf(await rowOf("a.md", RELAY));
    expect(await repoScan(fakeScan({ "a.md": `x\n${RELAY}`, [LIST]: list }), LIST)).toEqual({
      lines: ["2 files read", "allowed 1:", "  a.md:2: a relay address", "nothing it would change"],
      counts: [ONE_RELAY],
      exit: 0,
    });
  });

  it("takes one row for one text, twice on a line and again elsewhere in its file", async () => {
    const list = listOf(await rowOf("a.md", RELAY));
    const text = `${RELAY} ${RELAY}\n\n${RELAY}`;
    expect((await repoScan(fakeScan({ "a.md": text, [LIST]: list }), LIST)).exit).toBe(0);
  });

  it("hashes the value alone: one row for it under two names", async () => {
    const list = listOf(await rowOf("a.md", "x"));
    const text = `${NAMED}\n${joined("p", "asswd: x")}`;
    expect((await repoScan(fakeScan({ "a.md": text, [LIST]: list }), LIST)).exit).toBe(0);
  });

  it("still holds when the rest of its line changes, and when it moves in its file", async () => {
    const list = listOf(await rowOf("a.md", RELAY));
    const moved = `new first line\nother words, ${RELAY} and more`;
    expect((await repoScan(fakeScan({ "a.md": moved, [LIST]: list }), LIST)).exit).toBe(0);
  });

  it("reads no list it isn't given", async () => {
    const list = listOf(await rowOf("a.md", RELAY));
    expect((await repoScan(fakeScan({ "a.md": RELAY, [LIST]: list }), null)).exit).toBe(1);
  });
});

describe("repoScan, what a row doesn't accept (Design 3)", () => {
  it("stops on a second, different match on the same line", async () => {
    const list = listOf(await rowOf("a.md", RELAY));
    const scan = await repoScan(fakeScan({ "a.md": `${RELAY} ${OTHER}`, [LIST]: list }), LIST);
    expect(scan).toMatchObject({ exit: 1 });
    expect(scan.lines).toContain("it would change 1:");
  });

  it("stops on the same text in another file", async () => {
    const list = listOf(await rowOf("a.md", RELAY));
    const files = { "a.md": RELAY, "b.md": RELAY, [LIST]: list };
    const scan = await repoScan(fakeScan(files), LIST);
    expect(scan.lines.slice(-2)).toEqual(["it would change 1:", "  b.md:1: a relay address"]);
  });
});

/** What a scan with `row`s refused says of them: the row's file, its hash's start, and why. */
const refusedLine = async (row: ReturnType<typeof rowOf>, why: ShownWords) => {
  const { file, sha256 } = await row;
  return `  ${file} ${sha256.slice(0, 8)}: ${why}`;
};

describe("repoScan, a row refused (Designs 3 and 9)", () => {
  it("refuses a row whose match changed by a byte, and stops on the match", async () => {
    const list = listOf(await rowOf("a.md", RELAY));
    const scan = await repoScan(fakeScan({ "a.md": OTHER, [LIST]: list }), LIST);
    expect(scan).toEqual({
      lines: [
        "2 files read",
        `1 row of ${LIST} refused:`,
        await refusedLine(
          rowOf("a.md", RELAY),
          shownWords("it matches nothing there now, so take it out"),
        ),
        "it would change 1:",
        "  a.md:1: a relay address",
      ],
      exit: 1,
      counts: [ONE_RELAY],
    });
  });

  it("refuses a row whose file is gone", async () => {
    const list = listOf(await rowOf("gone.md", RELAY));
    const ports = fakeScan({ [LIST]: list }, [LIST, "gone.md"]);
    const scan = await repoScan(ports, LIST);
    expect(scan.exit).toBe(1);
    expect(scan.lines).toContain(
      await refusedLine(
        rowOf("gone.md", RELAY),
        shownWords("it matches nothing there now, so take it out"),
      ),
    );
  });

  it("refuses a row listed twice, naming it once", async () => {
    const row = await rowOf("a.md", RELAY);
    const scan = await repoScan(fakeScan({ "a.md": RELAY, [LIST]: listOf(row, row) }), LIST);
    expect(scan.exit).toBe(1);
    expect(scan.lines).toContain(`1 row of ${LIST} refused:`);
    expect(scan.lines).toContain(
      await refusedLine(rowOf("a.md", RELAY), shownWords("it's listed twice")),
    );
  });
});

describe("repoScan, what no row can allow (Designs 3 and 9)", () => {
  it("never allows a private key: one row would pass any key with its BEGIN line", async () => {
    const list = listOf(await rowOf("a.md", BEGIN));
    const files = { "a.md": `${keyOf("AAAA")}\n${keyOf("BBBB")}`, [LIST]: list };
    const scan = await repoScan(fakeScan(files), LIST);
    expect(scan).toEqual({
      lines: [
        "2 files read",
        `1 row of ${LIST} refused:`,
        await refusedLine(rowOf("a.md", BEGIN), shownWords("a private key is never allowed")),
        "it would change 2:",
        "  a.md:1: a private key",
        "  a.md:4: a private key",
      ],
      exit: 1,
      counts: [{ of: "a private key", in: "a.md", many: 2, needsApproval: true }],
    });
  });

  it.each(["packages/dalbo/tests/unit/a.test.ts", "docs/dalbo/features/a.feature"])(
    "refuses a row for a test value's file, and stops there: %s",
    async (file) => {
      const list = listOf(await rowOf(file, RELAY));
      const scan = await repoScan(fakeScan({ [file]: RELAY, [LIST]: list }), LIST);
      expect(scan.exit).toBe(1);
      expect(scan.lines).toContain(
        await refusedLine(
          rowOf(file, RELAY),
          shownWords("a test value is built from its parts, never allowed"),
        ),
      );
      expect(scan.lines).toContain(`  ${file}:1: a relay address`);
    },
  );
});

describe("repoScan, a list it can't use (Design 3)", () => {
  it.each([
    ["isn't there", {}, "can't be read"],
    ["can't be read", { [LIST]: null }, "can't be read"],
    ["isn't JSON", { [LIST]: "[" }, "isn't JSON"],
    ["isn't rows", { [LIST]: '[{"file":"a.md"}]' }, "isn't a list of accepted matches"],
  ])("exits 2 when it %s", async (_, list, why) => {
    const scan = await repoScan(fakeScan({ "a.md": "a", ...list }, ["a.md"]), LIST);
    expect(scan.exit).toBe(2);
    expect(scan.lines.join("\n")).toContain(`${LIST} ${why}`);
  });

  it.each([{ approved: "" }, { why: "" }, { approved: "  " }, { why: "  " }])(
    "exits 2 for a row not filled in, as --row leaves it (A2, 2): %j",
    async (blank) => {
      const row = { ...(await rowOf("a.md", RELAY)), ...blank };
      const scan = await repoScan(fakeScan({ "a.md": RELAY, [LIST]: listOf(row) }), LIST);
      expect(scan.exit).toBe(2);
    },
  );
});
