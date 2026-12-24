/** From bfg-mono-repo's tooling/scripts/tests/closedSets/spelledOnce.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { join } from "node:path";
import { expect, describe, it } from "vitest";
import { SPELLED_ONCE_USAGE, spelledOnceRun } from "#src/closedSets/spelledOnce.ts";
import { folderWith } from "#tests/folderWith.ts";
import { PACKAGE_LIST_PATH, packageListWith } from "#tests/packageList.ts";
import type { PackageEntryInput } from "#tests/packageList.ts";

/** closed-sets-spelled-once (src/closedSets/spelledOnce.ts): check C over every package's src. */

const row = (name: string, folder: string, src: boolean): PackageEntryInput => ({
  owner: "clanker-c7",
  name,
  folder,
  from: "new",
  published: false,
  src,
  baselineRow: { kind: "new" },
});

const ROWS = [
  row("ids", "packages/foundation/ids", true),
  row("room", "packages/protocol/room", true),
  row("not-in-yet", "packages/view/not-in-yet", true),
  row("config", "packages/config/config", false),
];

const SIDES = 'export type Side = "first" | "second";\n';

/**
 * A repo of ROWS, ids' and room's src holding `idsSource` and `roomSource`, and config's a set it
 * ignores.
 */
const repoWith = (idsSource: string, roomSource: string): string =>
  folderWith({
    "pnpm-workspace.yaml": "packages:\n  - packages/*/*\n",
    ...packageListWith(ROWS),
    "packages/foundation/ids/src/sides.ts": idsSource,
    "packages/protocol/room/src/seats.ts": roomSource,
    "packages/config/config/src/sides.ts": SIDES,
  });

describe("closed-sets-spelled-once", () => {
  it("passes when each set is spelled out once, counting them", () => {
    // Act
    const report = spelledOnceRun(
      ["."],
      repoWith(SIDES, 'export const SEATS = ["north", "south"] as const;\n'),
    );

    // Assert
    expect(report).toStrictEqual({
      passed: true,
      lines: ["closed-sets-spelled-once ✓: each closed set spelled out once: 2"],
    });
  });

  it("refuses a set two packages each spell out, naming every place, whatever reads no src", () => {
    // Act
    const report = spelledOnceRun(["."], repoWith(SIDES, SIDES));

    // Assert
    expect(report).toStrictEqual({
      passed: false,
      lines: [
        "closed-sets-spelled-once ✗: closed sets spelled out more than once: 1",
        '  ["first","second"]: packages/foundation/ids/src/sides.ts:1, packages/protocol/room/src/seats.ts:1',
      ],
    });
  });
});

describe("closed-sets-spelled-once, tracking distinct sets", () => {
  it("lists each set marked distinct as a special case, passing or failing", () => {
    // Arrange
    const marked =
      '// distinct set: seats in a room, not sides of a game\nexport type Seat = "first" | "second";\n';

    // Act
    const passing = spelledOnceRun(["."], repoWith(SIDES, marked));
    const failing = spelledOnceRun(["."], repoWith(SIDES + SIDES.replace("Side", "Again"), marked));

    // Assert
    expect({ passing: passing.lines, failing: failing.lines.at(-1) }).toStrictEqual({
      passing: [
        "closed-sets-spelled-once ✓: each closed set spelled out once: 2",
        "  distinct set (a special case): packages/protocol/room/src/seats.ts:2",
      ],
      failing: "  distinct set (a special case): packages/protocol/room/src/seats.ts:2",
    });
  });
});

describe("closed-sets-spelled-once, refusing to judge", () => {
  it("names the package list it can't read", () => {
    // Arrange
    const repo = folderWith({ "pnpm-workspace.yaml": "packages: []\n" });

    // Act, Assert
    expect(spelledOnceRun(["."], repo)).toStrictEqual({
      passed: false,
      lines: [`✗ ${join(repo, PACKAGE_LIST_PATH)}: not found`],
    });
  });

  it.each([{ argv: [] }, { argv: [".", "more"] }])("gives its usage given $argv", ({ argv }) => {
    // Act, Assert
    expect(spelledOnceRun(argv, "/")).toStrictEqual({ passed: false, lines: [SPELLED_ONCE_USAGE] });
  });
});
