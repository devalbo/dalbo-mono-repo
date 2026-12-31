/** From bfg-mono-repo's tooling/scripts/tests/closedSets/spelledOnce.test.ts at 7ce6e0de0. */
import { describe, expect, it } from "vitest";
import { SPELLED_ONCE_USAGE, spelledOnceRun } from "#src/repo/spelledOnce.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";
import type { Words } from "#tests/helpers/written.ts";

/** closed-sets-spelled-once over every package's source (src/repo/spelledOnce.ts). */

const SIDES = 'export type Side = "first" | "second";\n';
const MARKED = `// distinct set: seats in a room, not sides of a game\n${SIDES}`;

/** A repo whose packages `ids` and `room` have these sources. */
const repoWith = (ids: Words | null, room: Words) =>
  repoOf({ "packages/ids/src/sides.ts": ids, "packages/room/src/deep/seats.ts": room }, "lists");

describe("closed-sets-spelled-once", () => {
  it("passes when each set is spelled out once, counting them", async () => {
    // Act
    const report = await spelledOnceRun(
      ["."],
      repoWith(SIDES, 'export const SEATS = ["north", "south"] as const;\n'),
    );

    // Assert
    expect(report).toStrictEqual({
      exit: 0,
      counts: [],
      lines: ["closed-sets-spelled-once ✓: each closed set spelled out once: 2"],
    });
  });

  it("refuses a set two packages each spell out, naming every place and what to do", async () => {
    // Act
    const report = await spelledOnceRun([], repoWith(SIDES, SIDES));

    // Assert
    expect(report).toStrictEqual({
      exit: 1,
      counts: ["packages/ids/src/sides.ts", "packages/room/src/deep/seats.ts"].map((file) => ({
        of: '["first","second"]',
        in: file,
        many: 1,
        needsApproval: false,
      })),
      lines: [
        '✗ ["first","second"]: packages/ids/src/sides.ts:1, packages/room/src/deep/seats.ts:1',
        "closed-sets-spelled-once ✗: 1 spelled out more than once: keep one and take the others from it, or, for a set that only happens to match, say `distinct set: <why>` in a comment above it",
      ],
    });
  });
});

describe("closed-sets-spelled-once, what it reads", () => {
  it("reads source alone: a test, a declaration file and the archive may write a set again", async () => {
    // Arrange
    const repo = repoOf(
      {
        "packages/ids/src/sides.ts": SIDES,
        "packages/ids/src/sides.d.ts": SIDES,
        "packages/ids/tests/unit/sides.test.ts": SIDES,
        "archive/packages/ids/src/sides.ts": SIDES,
        "packages/ids/src/notes.md": SIDES,
      },
      "lists",
    );

    // Act
    const { exit } = await spelledOnceRun([], repo);

    // Assert
    expect(exit).toBe(0);
  });
});

describe("closed-sets-spelled-once, tracking distinct sets", () => {
  it("lists each set marked distinct as a special case, passing or failing", async () => {
    // Act
    const passing = await spelledOnceRun([], repoWith(SIDES, MARKED));
    const failing = await spelledOnceRun(
      [],
      repoWith(SIDES + SIDES.replace("Side", "Again"), MARKED),
    );

    // Assert
    expect({ passing: passing.lines, failing: failing.lines.at(-1) }).toStrictEqual({
      passing: [
        "closed-sets-spelled-once ✓: each closed set spelled out once: 2",
        "  distinct set (a special case): packages/room/src/deep/seats.ts:2",
      ],
      failing: "  distinct set (a special case): packages/room/src/deep/seats.ts:2",
    });
  });
});

describe("closed-sets-spelled-once, refusing to judge", () => {
  it.each([
    ["git can't list the files", repoOf({}, "can't"), "✗ git couldn't list the root's files"],
    ["there's no source", repoOf({}, "lists"), "✗ no package has any source: not judged"],
    [
      "a file doesn't parse",
      repoWith(SIDES, "const = ;"),
      "✗ packages/room/src/deep/seats.ts: it couldn't be read as TypeScript",
    ],
    [
      "a file is gone since git listed it",
      repoWith(null, SIDES),
      "✗ packages/ids/src/sides.ts: it couldn't be read as TypeScript",
    ],
  ])("says so where %s", async (_where, repo, line) => {
    // Act
    const report = await spelledOnceRun([], repo);

    // Assert
    expect(report).toStrictEqual({ exit: 2, counts: [], lines: [line] });
  });

  it("gives its usage for more than one root", async () => {
    // Act
    const report = await spelledOnceRun([".", "more"], repoOf({}, "lists"));

    // Assert
    expect(report).toStrictEqual({ exit: 2, counts: [], lines: [SPELLED_ONCE_USAGE] });
  });
});
