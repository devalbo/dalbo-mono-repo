import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { blockNameSchema, blockOf } from "../../../../src/commands/cmd/block.ts";
import { commandLineSchema } from "../../../../src/recording/typed.ts";
import { plainResult } from "../../../helpers/plainError.ts";

/** A block read and checked whole (slice-013a, Designs 12, 19 and 20). */

const NAME = blockNameSchema.parse("blk-1");
type Typed = z.input<typeof commandLineSchema>;
const read = (...lines: readonly Typed[]) =>
  plainResult(
    blockOf(
      NAME,
      lines.map((line) => commandLineSchema.parse(line)),
    ),
  );

/** Why the block is refused, said plainly; null when it isn't. */
const refusal = (...lines: readonly Typed[]) => {
  const block = read(...lines);
  return block.success ? null : block.error.message;
};

describe("a block's id (P31)", () => {
  it("is a word for its kind and a count", () => {
    // Act, Assert
    expect(blockNameSchema.safeParse("checkpoint-13").success).toBe(true);
    expect(blockNameSchema.safeParse("switch-many-16").success).toBe(true);
    expect(blockNameSchema.safeParse("blk").success).toBe(false);
    expect(blockNameSchema.safeParse("Blk-1").success).toBe(false);
    expect(blockNameSchema.safeParse("blk-0").success).toBe(false);
  });
});

describe("a block's lines, read", () => {
  it("reads each line's step: echo, cd, dalbo's own, through pnpm or not, and git's", () => {
    // Act
    const block = read(
      'echo "dalbo: run blk-1"',
      "cd /repo",
      "",
      "pnpm dalbo slice add --name 'the one'",
      "dalbo slices",
      'git commit -m "step 6: dalbo cmd"',
    );

    // Assert
    expect(block).toEqual({
      success: true,
      data: {
        name: "blk-1",
        lines: [
          { line: 'echo "dalbo: run blk-1"', step: { kind: "echo", words: ["dalbo: run blk-1"] } },
          { line: "cd /repo", step: { kind: "cd", folder: "/repo" } },
          {
            line: "pnpm dalbo slice add --name 'the one'",
            step: { kind: "dalbo", words: ["slice", "add", "--name", "the one"] },
          },
          { line: "dalbo slices", step: { kind: "dalbo", words: ["slices"] } },
          {
            line: 'git commit -m "step 6: dalbo cmd"',
            step: { kind: "git", words: ["commit", "-m", "step 6: dalbo cmd"] },
          },
        ],
      },
    });
  });
});

describe("a block with nothing to run", () => {
  it("refuses a block with no lines but blank ones", () => {
    // Act, Assert
    expect(read(" ", "")).toEqual({
      success: false,
      error: { code: "CMD_LINE_REFUSED", message: "block blk-1 has no lines" },
    });
  });
});

describe("a line it won't run refuses the block, naming the line, before any runs", () => {
  it("refuses a push, wherever it is, and git's options before its subcommand", () => {
    // Act, Assert
    expect(refusal("dalbo slices", "git push origin main")).toContain(
      "line 2, git push origin main: a push is never run in a block: run it by hand",
    );
    expect(refusal("git -C . push")).toContain("line 1, git -C . push: git's options go after");
  });

  it("refuses git off the list, an alias among them", () => {
    // Act, Assert
    expect(refusal("git rebase main")).toContain("a block runs git with switch, add, commit");
    expect(refusal("git p")).toContain("line 1, git p: a block runs git with");
  });

  it("refuses a shell, a cd not from the root, and a quote left open", () => {
    // Act, Assert
    expect(refusal("sh -c git push")).toContain("echo and cd: no shell");
    expect(refusal("cd packages")).toContain("names one folder, from the root (P31)");
    expect(refusal("cd /a /b")).toContain("names one folder");
    expect(refusal('dalbo slice add --name "open')).toContain("a quote is left open");
    expect(refusal("git push")).toContain("nothing in the block was run");
  });
});
