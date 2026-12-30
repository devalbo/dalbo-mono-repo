import { describe, expect, it } from "vitest";
import { codemodCommand } from "#src/cli/command.ts";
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
