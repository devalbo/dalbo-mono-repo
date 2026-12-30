import { type ShownWords, shownWords } from "dalbo-brands";
import { joined, wsAt } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { repoScan } from "#src/secrets/scan/repo.ts";
import { fakeScan, fakeScanOf, LIST, listOf, rowOf } from "./fakeScan.ts";

/** The secrets scan's list of accepted matches: what a row allows, and what's refused (slice-024, Designs 3 and 9). */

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

describe("repoScan, a match accepted (Design 3)", () => {
  it("passes a match with a row, counted as allowed by file and line", async () => {
    // Arrange
    const row = await rowOf("a.md", RELAY);
    const list = listOf(row);

    // Act, Assert
    await expect(
      repoScan(fakeScan({ "a.md": `x\n${RELAY}`, [LIST]: list }), LIST),
    ).resolves.toStrictEqual({
      lines: ["2 files read", "allowed 1:", "  a.md:2: a relay address", "nothing it would change"],
      counts: [ONE_RELAY],
      exit: 0,
    });
  });

  it("takes one row for one text, twice on a line and again elsewhere in its file", async () => {
    // Arrange
    const row = await rowOf("a.md", RELAY);
    const list = listOf(row);
    const text = `${RELAY} ${RELAY}\n\n${RELAY}`;

    // Act, Assert
    const scan = await repoScan(fakeScan({ "a.md": text, [LIST]: list }), LIST);
    expect(scan.exit).toBe(0);
  });

  it("hashes the value alone: one row for it under two names", async () => {
    // Arrange
    const row = await rowOf("a.md", "x");
    const list = listOf(row);
    const text = `${NAMED}\n${joined("p", "asswd: x")}`;

    // Act, Assert
    const scan = await repoScan(fakeScan({ "a.md": text, [LIST]: list }), LIST);
    expect(scan.exit).toBe(0);
  });
});

describe("repoScan, a match accepted, and what it goes by", () => {
  it("still holds when the rest of its line changes, and when it moves in its file", async () => {
    // Arrange
    const row = await rowOf("a.md", RELAY);
    const list = listOf(row);
    const moved = `new first line\nother words, ${RELAY} and more`;

    // Act, Assert
    const scan = await repoScan(fakeScan({ "a.md": moved, [LIST]: list }), LIST);
    expect(scan.exit).toBe(0);
  });

  it("reads no list it isn't given", async () => {
    // Arrange
    const row = await rowOf("a.md", RELAY);
    const list = listOf(row);

    // Act, Assert
    const scan = await repoScan(fakeScan({ "a.md": RELAY, [LIST]: list }), null);
    expect(scan.exit).toBe(1);
  });
});

describe("repoScan, what a row doesn't accept (Design 3)", () => {
  it("stops on a second, different match on the same line", async () => {
    // Arrange
    const row = await rowOf("a.md", RELAY);
    const list = listOf(row);

    // Act
    const scan = await repoScan(fakeScan({ "a.md": `${RELAY} ${OTHER}`, [LIST]: list }), LIST);

    // Assert
    expect(scan).toMatchObject({ exit: 1 });
    expect(scan.lines).toContain("it would change 1:");
  });

  it("stops on the same text in another file", async () => {
    // Arrange
    const row = await rowOf("a.md", RELAY);
    const list = listOf(row);
    const files = { "a.md": RELAY, "b.md": RELAY, [LIST]: list };

    // Act
    const scan = await repoScan(fakeScan(files), LIST);

    // Assert
    expect(scan.lines.slice(-2)).toStrictEqual(["it would change 1:", "  b.md:1: a relay address"]);
  });
});

/** What a scan with `row`s refused says of them: the row's file, its hash's start, and why. */
const refusedLine = async (row: ReturnType<typeof rowOf>, why: ShownWords) => {
  const { file, sha256 } = await row;
  return `  ${file} ${sha256.slice(0, 8)}: ${why}`;
};

describe("repoScan, a row refused (Designs 3 and 9)", () => {
  it("refuses a row whose match changed by a byte, and stops on the match", async () => {
    // Arrange
    const row = await rowOf("a.md", RELAY);
    const list = listOf(row);

    // Act
    const scan = await repoScan(fakeScan({ "a.md": OTHER, [LIST]: list }), LIST);

    // Assert
    const refusal = await refusedLine(
      rowOf("a.md", RELAY),
      shownWords("it matches nothing there now, so take it out"),
    );
    expect(scan).toStrictEqual({
      lines: [
        "2 files read",
        `1 row of ${LIST} refused:`,
        refusal,
        "it would change 1:",
        "  a.md:1: a relay address",
      ],
      exit: 1,
      counts: [ONE_RELAY],
    });
  });

  it("refuses a row whose file is gone", async () => {
    // Arrange
    const row = await rowOf("gone.md", RELAY);
    const list = listOf(row);
    const ports = fakeScanOf({ [LIST]: list }, [LIST, "gone.md"]);

    // Act
    const scan = await repoScan(ports, LIST);

    // Assert
    expect(scan.exit).toBe(1);
    const refused = await refusedLine(
      rowOf("gone.md", RELAY),
      shownWords("it matches nothing there now, so take it out"),
    );
    expect(scan.lines).toContain(refused);
  });
});

describe("repoScan, a row listed twice (Designs 3 and 9)", () => {
  it("refuses a row listed twice, naming it once", async () => {
    // Arrange
    const row = await rowOf("a.md", RELAY);

    // Act
    const scan = await repoScan(fakeScan({ "a.md": RELAY, [LIST]: listOf(row, row) }), LIST);

    // Assert
    expect(scan.exit).toBe(1);
    expect(scan.lines).toContain(`1 row of ${LIST} refused:`);
    const refused = await refusedLine(rowOf("a.md", RELAY), shownWords("it's listed twice"));
    expect(scan.lines).toContain(refused);
  });
});

describe("repoScan, what no row can allow (Designs 3 and 9)", () => {
  it("never allows a private key: one row would pass any key with its BEGIN line", async () => {
    // Arrange
    const row = await rowOf("a.md", BEGIN);
    const list = listOf(row);
    const files = { "a.md": `${keyOf("AAAA")}\n${keyOf("BBBB")}`, [LIST]: list };

    // Act
    const scan = await repoScan(fakeScan(files), LIST);

    // Assert
    const refusal = await refusedLine(
      rowOf("a.md", BEGIN),
      shownWords("a private key is never allowed"),
    );
    expect(scan).toStrictEqual({
      lines: [
        "2 files read",
        `1 row of ${LIST} refused:`,
        refusal,
        "it would change 2:",
        "  a.md:1: a private key",
        "  a.md:4: a private key",
      ],
      exit: 1,
      counts: [{ of: "a private key", in: "a.md", many: 2, needsApproval: true }],
    });
  });
});

describe("repoScan, in a file that has made-up secrets", () => {
  it.each(["packages/dalbo/tests/unit/a.test.ts", "docs/dalbo/features/a.feature"])(
    "refuses a row for a test value's file, and stops there: %s",
    async (file) => {
      // Arrange
      const row = await rowOf(file, RELAY);
      const list = listOf(row);

      // Act
      const scan = await repoScan(fakeScan({ [file]: RELAY, [LIST]: list }), LIST);

      // Assert
      expect(scan.exit).toBe(1);
      const refused = await refusedLine(
        rowOf(file, RELAY),
        shownWords("a test value is built from its parts, never allowed"),
      );
      expect(scan.lines).toContain(refused);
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
    // Act
    const scan = await repoScan(fakeScanOf({ "a.md": "a", ...list }, ["a.md"]), LIST);

    // Assert
    expect(scan.exit).toBe(2);
    expect(scan.lines.join("\n")).toContain(`${LIST} ${why}`);
  });

  it.each([{ approved: "" }, { why: "" }, { approved: "  " }, { why: "  " }])(
    "exits 2 for a row not filled in, as --row leaves it (A2, 2): %j",
    async (blank) => {
      // Arrange
      const filled = await rowOf("a.md", RELAY);
      const row = { ...filled, ...blank };

      // Act
      const scan = await repoScan(fakeScan({ "a.md": RELAY, [LIST]: listOf(row) }), LIST);

      // Assert
      expect(scan.exit).toBe(2);
    },
  );
});
