import { describe, expect, it } from "vitest";
import { repoScan } from "#src/secrets/scan/repo.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";
import { fakeScan, fakeScanOf, hashOf } from "./fakeScan.ts";

/** The secrets scan over the repo: what it reads, stops on and counts (slice-024, Designs 2 and 7). */

const RELAY = wsAt("localhost:4000/");
const OTHER = wsAt("localhost:5000/");
const NAMED = joined("p", "assword: x");
describe("repoScan, the files read (Design 2)", () => {
  it("counts the files read, with nothing to stop on, and exits 0", async () => {
    // Act, Assert
    await expect(
      repoScan(fakeScan({ "a.ts": "a line", "b.ts": "another" }), null),
    ).resolves.toStrictEqual({
      lines: ["2 files read", "nothing it would change"],
      counts: [],
      exit: 0,
    });
  });

  it("leaves out and counts an empty file and one gone from the working copy", async () => {
    // Arrange
    const ports = fakeScanOf({ "a.ts": "a line", "empty.ts": "" }, ["a.ts", "empty.ts", "gone.ts"]);

    // Act, Assert
    await expect(repoScan(ports, null)).resolves.toStrictEqual({
      lines: ["1 files read", "left out: 1 empty, 1 gone", "nothing it would change"],
      counts: [],
      exit: 0,
    });
  });

  it("stops on a secret in a file whose name is outside ASCII, never counting it gone", async () => {
    // Act
    const scan = await repoScan(fakeScan({ "café.txt": `see ${RELAY}` }), null);

    // Assert
    expect(scan).toStrictEqual({
      lines: ["1 files read", "it would change 1:", "  café.txt:1: a relay address"],
      counts: [{ of: "a relay address", in: "café.txt", many: 1, needsApproval: true }],
      exit: 1,
    });
  });
});

describe("repoScan, what it says of a stop (Design 2)", () => {
  it("names a stop by file, line and kind, a line each, never its text or its hash", async () => {
    // Arrange
    const text = `clean\n${RELAY} and ${OTHER}, ${NAMED}`;

    // Act
    const scan = await repoScan(fakeScan({ "a.md": text }), null);

    // Assert
    expect(scan.lines).toStrictEqual([
      "1 files read",
      "it would change 2:",
      "  a.md:2: a relay address",
      "  a.md:2: a named secret",
    ]);
    const said = scan.lines.join("\n");
    expect(said).not.toContain("localhost");
    const hash = await hashOf(RELAY);
    expect(said).not.toContain(hash.slice(0, 8));
  });

  it("doesn't stop on the words already put in a secret's place", async () => {
    // Arrange
    const placeholder = `${joined("t", "oken=")}<withheld: a token>`;

    // Act, Assert
    const scan = await repoScan(fakeScan({ "a.md": placeholder }), null);
    expect(scan.exit).toBe(0);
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
    ["git fails", fakeScanOf({ "a.ts": "a" }, null), "git couldn't list the repo's files"],
    ["a file can't be read", fakeScan({ "a.ts": "a", "b.ts": null }), "b.ts can't be read"],
    ["git lists nothing", fakeScan({}), "no file to read, so nothing was looked at"],
    [
      "every file is empty or gone",
      fakeScanOf({ "a.ts": "" }, ["a.ts", "b.ts"]),
      "no file to read, so nothing was looked at",
    ],
    [
      "a name isn't UTF-8, so the file can't be found by it",
      fakeScanOf({ "a.ts": "a" }, ["a.ts", "caf\uFFFD.txt"]),
      "caf\uFFFD.txt can't be read",
    ],
  ])("exits 2 when %s", async (_, ports, why) => {
    // Act, Assert
    await expect(repoScan(ports, null)).resolves.toStrictEqual({
      lines: [`scrubCheck: ${why}`],
      exit: 2,
      counts: [],
    });
  });
});
