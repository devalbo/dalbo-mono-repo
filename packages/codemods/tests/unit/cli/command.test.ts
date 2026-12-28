import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { codemodCommand } from "#src/cli/command.ts";
import { statusAsked, toldByStatus } from "#src/cli/committed.ts";
import { madeRepo } from "#tests/unit/helpers/repo.ts";
import type { Text } from "#src/sweeps/code.ts";

/** `pnpm codemod …`, from what's typed to what it ends with (slice-064a). */

const FILE = "packages/one/a.test.ts";
const TEXT = 'import { expect } from "vitest";\nexpect([1]).toEqual([1]);\n';

const ran = (line: Text) => codemodCommand(line.split(" "), madeRepo([[FILE, TEXT]], []));

describe("pnpm codemod", () => {
  it("ends 0 with a report, though it's only said", async () => {
    // Arrange, Act, Assert
    await expect(ran("strict-equal --under packages")).resolves.toStrictEqual({
      lines: [
        "pnpm codemod strict-equal --under packages",
        "would change 1 place in 1 file, and left 0",
        `  ${FILE}: 1`,
      ],
      exit: 0,
    });
  });

  it.each([
    ["it's typed wrongly", "strict-equal"],
    ["there's nothing to read", "strict-equal --under packages/two"],
  ])("ends 2 where %s", async (_what, line) => {
    // Arrange, Act, Assert
    await expect(ran(line)).resolves.toMatchObject({ exit: 2 });
  });
});

describe("what git's asked", () => {
  it("is of each file by itself, one ignored or not known to it too", () => {
    // Arrange
    const file = repoPathSchema.parse(FILE);

    // Act
    const asked = statusAsked([file]);

    // Assert
    expect(asked).toStrictEqual([
      "status",
      "--porcelain",
      "-z",
      "--no-renames",
      "--untracked-files=all",
      "--ignored",
      "--",
      FILE,
    ]);
  });
});

describe("what git status told of", () => {
  it("is each path, changed, not known or ignored, as it's spelled", () => {
    // Arrange, Act
    const paths = toldByStatus(" M packages/a.ts\0?? packages/b c.ts\0!! packages/é.ts\0");

    // Assert
    expect(paths).toStrictEqual(["packages/a.ts", "packages/b c.ts", "packages/é.ts"]);
  });

  it("is nothing where it printed nothing", () => {
    // Arrange, Act, Assert
    expect(toldByStatus("")).toStrictEqual([]);
  });
});
