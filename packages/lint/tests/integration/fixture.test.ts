import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { codeSmellsRun } from "#src/codeSmells/command.ts";
import { docLinksRun } from "#src/repo/docLinks.ts";
import { spelledOnceRun } from "#src/repo/spelledOnce.ts";
import { fixtureAt, listing } from "#tests/helpers/fixtures.ts";
import { linksAt } from "../../bin/linkinatorAt.ts";
import { lintAt } from "../../bin/oxlintAt.ts";

/**
 * Each fixture through the real tool and the command (slice-023a, slice-023e; cl-rp1/510#3): oxlint with its config and
 * the plugin, linkinator, and the parser. Git's list alone is stood in, since no test runs git.
 */

/** Each starts its tool. */
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe("code-smells over its fixture", () => {
  it("counts what's there, and refuses each count that isn't its row's", () => {
    // Act
    const answer = codeSmellsRun([fixtureAt("code-smells")], {
      portsAt: listing(
        "code-smells.approved.json",
        "packages/p/package.json",
        "packages/p/src/twice.ts",
      ),
      lintAt,
      writeList: () => {
        throw new Error("the check writes no list");
      },
    });

    // Assert
    expect(answer).toStrictEqual({
      exit: 1,
      lines: [
        "✗ packages/p src: let: 1, past the 0 code-smells.approved.json allows",
        "    packages/p/src/twice.ts:2",
        "✗ packages/p src: unknown: 2, past the 1 code-smells.approved.json allows",
        "    packages/p/src/twice.ts:1",
        "    packages/p/src/twice.ts:1",
        "✗ code-smells.approved.json allows packages/p src: cast 1, and there's none: take its row out",
        "code-smells ✗: 2 past, 1 under, 0 listed twice, of 3 smells",
      ],
      counts: [
        { of: "let", in: "packages/p/src/twice.ts", many: 1, needsApproval: true },
        { of: "unknown", in: "packages/p/src/twice.ts", many: 2, needsApproval: true },
      ],
    });
  });
});

describe("doc-links over its fixture", () => {
  it("names the file and the heading that aren't there", () => {
    // Act
    const { exit, lines } = docLinksRun([fixtureAt("doc-links")], {
      portsAt: listing("README.md"),
      linksAt,
    });

    // Assert
    expect({ exit, lines: lines.toSorted() }).toStrictEqual({
      exit: 1,
      lines: [
        "doc-links ✗: 2 broken: point each at where it went, or take it out",
        "✗ README.md: README.md#gone: no such heading in it",
        "✗ README.md: gone.md: not there",
      ],
    });
  });
});

describe("closed-sets-spelled-once over its fixture", () => {
  it("names the set, and both packages that spell it out", () => {
    // Act
    const { exit, lines } = spelledOnceRun(
      [fixtureAt("closed-sets-twice")],
      listing("packages/ids/src/sides.ts", "packages/room/src/seats.ts"),
    );

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(
      '✗ ["first","second"]: packages/ids/src/sides.ts:3, packages/room/src/seats.ts:3',
    );
  });
});
