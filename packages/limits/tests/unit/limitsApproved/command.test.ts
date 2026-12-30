import { describe, expect, it } from "vitest";
import { limitsApprovedRun, USAGE } from "#src/limitsApproved/command.ts";
import type { Most } from "#src/limitsApproved/limits.ts";
import type { FolderPath } from "#src/report.ts";
import { fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import { APPROVAL } from "#tests/helpers/approval.ts";
import { keptNowhere } from "#tests/helpers/written.ts";

/** limits-approved over a repo, git and the files stood in (src/limitsApproved/command.ts). */

const REPO = {
  "package.json": JSON.stringify({ name: "root" }),
  "p/strict/package.json": JSON.stringify({
    name: "strict",
    limits: { fileLines: { most: 200, why: "short files" } },
  }),
  "p/plain/package.json": JSON.stringify({ name: "plain" }),
  "archive/old/package.json": JSON.stringify({ name: "old", limits: { fileLines: { most: 900 } } }),
  "limits.approved.json": JSON.stringify({ approvedBy: [], rows: [] }),
};

describe("limitsApprovedRun, reading", () => {
  it("judges each package but the root and the archive's, at the root it's given", async () => {
    // Arrange
    const asked: FolderPath[] = [];

    // Act
    const report = await limitsApprovedRun(
      ["/a/repo"],
      fakePortsAt(fakePorts(REPO, "git lists them"), asked),
    );

    // Assert
    expect({ report, asked }).toStrictEqual({
      report: {
        exit: 0,
        counts: [],
        lines: [
          "limits-approved ✓: 2 packages, 1 with limits of their own, 0 looser and each approved",
        ],
      },
      asked: ["/a/repo"],
    });
  });

  it("refuses a looser limit, read from a package.json, with no row", async () => {
    // Arrange
    const loose = JSON.stringify({
      name: "plain",
      limits: { folderEntries: { most: 20, why: "w" } },
    });

    // Act
    const report = await limitsApprovedRun(
      [],
      fakePortsAt(
        fakePorts({ ...REPO, "p/plain/package.json": loose }, "git lists them"),
        keptNowhere(),
      ),
    );

    // Assert
    expect(report.exit).toBe(1);
  });
});

describe("limitsApprovedRun, refusing", () => {
  it("says its usage when given more than a root", async () => {
    // Act
    const { lines } = await limitsApprovedRun(
      ["a", "b"],
      fakePortsAt(fakePorts(REPO, "git lists them"), keptNowhere()),
    );

    // Assert
    expect(lines).toStrictEqual([USAGE]);
  });

  it("says when git can't list the files", async () => {
    // Act
    const { lines } = await limitsApprovedRun(
      [],
      fakePortsAt(fakePorts(REPO, "git can't"), keptNowhere()),
    );

    // Assert
    expect(lines).toStrictEqual(["✗ git couldn't list the root's files"]);
  });

  it("names a list that isn't there", async () => {
    // Arrange
    const { "limits.approved.json": _, ...rest } = REPO;

    // Act
    const { lines } = await limitsApprovedRun(
      [],
      fakePortsAt(fakePorts(rest, "git lists them"), keptNowhere()),
    );

    // Assert
    expect(lines).toStrictEqual(["✗ limits.approved.json: not there"]);
  });
});

describe("limitsApprovedRun, refusing a package's own limits", () => {
  it("names a package.json whose limits aren't the style guide's", async () => {
    // Arrange
    const odd = JSON.stringify({ name: "plain", limits: { fileLines: { most: 400 } } });

    // Act
    const report = await limitsApprovedRun(
      [],
      fakePortsAt(
        fakePorts({ ...REPO, "p/plain/package.json": odd }, "git lists them"),
        keptNowhere(),
      ),
    );

    // Assert
    expect(report.lines).toStrictEqual([
      "✗ p/plain/package.json: not as it should be: limits.fileLines.why Invalid input: expected string, received undefined",
    ]);
  });
});

/** A row approving `plain`'s `fileLines` up to `most`. */
const plainRow = (most: Most) => ({
  package: "plain",
  limit: "fileLines",
  most,
  approvedBy: APPROVAL,
});

describe("limitsApprovedRun, a row with no approval", () => {
  it("refuses the list whole, naming the row", async () => {
    // Arrange
    const { approvedBy: _, ...row } = plainRow(400);
    const list = JSON.stringify({ approvedBy: [], rows: [row] });

    // Act
    const { exit, lines } = await limitsApprovedRun(
      [],
      fakePortsAt(
        fakePorts({ ...REPO, "limits.approved.json": list }, "git lists them"),
        keptNowhere(),
      ),
    );

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toContain("✗ limits.approved.json: not as it should be: rows.0.approvedBy ");
  });
});

describe("limitsApprovedRun, a list naming one package's limit twice (amended)", () => {
  it("refuses the list whole, naming the package, the limit and both rows' most", async () => {
    // Arrange
    const list = JSON.stringify({ approvedBy: [], rows: [plainRow(400), plainRow(350)] });

    // Act
    const report = await limitsApprovedRun(
      [],
      fakePortsAt(
        fakePorts({ ...REPO, "limits.approved.json": list }, "git lists them"),
        keptNowhere(),
      ),
    );

    // Assert
    expect(report).toStrictEqual({
      exit: 2,
      counts: [],
      lines: [
        "✗ limits.approved.json: not as it should be: rows.1 plain's fileLines is listed twice, at 400 and at 350: each package's limit once",
      ],
    });
  });
});
