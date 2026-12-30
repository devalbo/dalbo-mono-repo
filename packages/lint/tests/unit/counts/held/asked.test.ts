import { describe, expect, it, vi } from "vitest";
import { type HeldPorts, listsHeldRun, USAGE } from "#src/counts/held/command.ts";
import type { Words } from "#tests/helpers/written.ts";
import { approvedAt, asksOver, filesOver, heldOver } from "./heldScene.ts";

/** How lists-held is run, and how it says what it found (slice-047d). */

const WRONG: readonly (readonly Words[])[] = [["--all"], [".", "more"]];

describe("lists-held, as it's run", () => {
  it.each(WRONG)("gives its usage for %s", async (...argv) => {
    // Act
    const report = await listsHeldRun(argv.filter(Boolean), {
      asks: asksOver({}),
      portsAt: () => filesOver({}),
    });

    // Assert
    expect(report).toMatchObject({ exit: 2, lines: [USAGE] });
  });

  it("is run at the root it's given, asked of its files and its history", async () => {
    // Arrange
    const portsAt = vi.fn<HeldPorts["portsAt"]>(() => filesOver({}));
    const asks = asksOver({});
    const texts = vi.spyOn(asks, "textsAt");

    // Act
    await listsHeldRun(["packages/one"], { asks, portsAt });

    // Assert
    expect(portsAt).toHaveBeenCalledExactlyOnceWith("packages/one");
    expect(texts.mock.calls.map(([root]) => root)).toStrictEqual(["packages/one"]);
  });

  it("refuses where git can't list the root's files", async () => {
    // Act
    const { exit, lines } = await listsHeldRun([], {
      asks: asksOver({}),
      portsAt: () => ({ ...filesOver({}), listPaths: () => Promise.resolve(null) }),
    });

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toBe("✗ LIST_UNREADABLE: git couldn't list the root's files");
  });
});

describe("what lists-held says of a raise", () => {
  it("cuts a name that runs to pages, as how the lint is measured does", async () => {
    // Arrange
    const list = "lint-counts.approved.json";
    const measured = { leftOut: ["a".repeat(500)] };

    // Act
    const { lines } = await heldOver({ now: { [list]: { measured, rows: [] } } });

    // Assert
    expect(lines[0]).toMatch(/^✗ lint-counts\.approved\.json: measured: .{150}…: new: /u);
  });

  it("counts each list's rows that went up, and none that has its approval", async () => {
    // Arrange
    const row = { folder: "packages/one", most: 13 };
    const rows = [
      { ...row, approvedBy: approvedAt("2026-12-29T04:05:06.789Z") },
      { ...row, folder: "packages/two" },
      { ...row, folder: "packages/three" },
    ];

    // Act
    const { counts } = await heldOver({ now: { "folder-sizes.approved.json": { rows } } });

    // Assert
    expect(counts).toStrictEqual([
      {
        of: "raised-with-no-approval",
        in: "folder-sizes.approved.json",
        many: 2,
        needsApproval: false,
      },
    ]);
  });
});

const SECRETS = "secrets-scan-allowed.approved.json";
const secret = { file: "notes.md", sha256: "one", approved: 'devalbo, 2026-12-29: "yes"' };
const BY_HAND = `  ${SECRETS} is written by hand: take the row out, or begin its \`approved\` with who approved it and when, the time given`;

describe("what lists-held says to do of a new secret", () => {
  it("is by hand, and never by a command that doesn't raise that list", async () => {
    // Act
    const { lines } = await heldOver({ now: { [SECRETS]: [secret] } });

    // Assert
    expect(lines.slice(1, -1)).toStrictEqual([BY_HAND]);
  });

  it("is said beside what's to be done of the other lists", async () => {
    // Arrange
    const rows = [{ folder: "packages/one", most: 13 }];

    // Act
    const { lines } = await heldOver({
      now: { [SECRETS]: [secret], "folder-sizes.approved.json": { rows } },
    });

    // Assert
    expect(lines).toContain(BY_HAND);
    expect(lines.join("\n")).toContain("pnpm lists:today --raise <list>");
  });
});

describe("what lists-held ends with where it refuses", () => {
  it("says what to do next, once, above how it all came out", async () => {
    // Arrange
    const rows = [
      { folder: "packages/one", most: 13 },
      { folder: "packages/two", most: 13 },
    ];

    // Act
    const { lines } = await heldOver({ now: { "folder-sizes.approved.json": { rows } } });

    // Assert
    expect(lines).toHaveLength(4);
    expect(lines[2]).toBe(
      "  put each right, then `pnpm lists:today`; or, once it's approved, `pnpm lists:today --raise <list>`, with the approval",
    );
    expect(lines[3]).toContain("lists-held ✗: 2 raised with no approval of its own");
  });
});
