import { exitCodeSchema, type FilePath, pidSchema } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { type Processes, toolOutputSchema } from "#src/adapters/ports.ts";
import { programAt } from "#src/commands/check/beforehand/program.ts";
import { filesOver } from "#tests/helpers/fakeFiles.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { errorOf, plainError } from "#tests/helpers/plainError.ts";

/** The program a worktree's checks are run by, and what it offers (slice-003a4, Design 1). */

const ROOT = path("/a-repo");
const OFFERS = {
  before: ["next-edit"],
  unlessTyped: "next-edit",
  reviewing: [],
  checks: ["lint"],
  places: [],
};
type Printed = z.input<typeof toolOutputSchema>;

/** What a program that's started gives: its exit, and what it prints. */
const giving = (
  code: z.input<typeof exitCodeSchema>,
  stdout: Printed,
  stderr: Printed,
): Processes["run"] =>
  vi.fn<Processes["run"]>(() =>
    Promise.resolve({
      code: exitCodeSchema.parse(code),
      stdout: toolOutputSchema.parse(stdout),
      stderr: toolOutputSchema.parse(stderr),
    }),
  );

const SET = new Map<FilePath, Printed>([
  [path("/a-repo/package.json"), `{"dalbo":{"checksBy":["node","bin/checks.ts"]}}`],
]);
/** The program asked in a worktree with `files`, by a dalbo that starts it with `run`. */
const asked = (files: Parameters<typeof filesOver>[0], run: Processes["run"]) =>
  programAt(
    {
      files: filesOver(files, [], {}, new Map()),
      processes: { run, pid: pidSchema.parse(1), running: () => Promise.resolve(true) },
    },
    ROOT,
  );

describe("a worktree's program of checks", () => {
  it("is the one its package.json names, asked at its root what it offers", async () => {
    // Arrange
    const run = giving(0, JSON.stringify(OFFERS), "");

    // Act
    const program = await asked(SET, run);

    // Assert
    expect(program).toStrictEqual({
      success: true,
      data: { tool: "node", args: ["bin/checks.ts"], offers: OFFERS },
    });
    expect(run).toHaveBeenCalledExactlyOnceWith("node", ["bin/checks.ts", "--offers"], ROOT);
  });

  it("is never started where none is named", async () => {
    // Arrange
    const run = giving(0, "", "");

    // Act
    const program = await asked(new Map(), run);

    // Assert
    expect(errorOf(program).code).toBe("NO_CHECKS_SET");
    expect(run).not.toHaveBeenCalled();
  });

  it.each([
    { what: "ends badly", run: giving(3, "", "no such file\n"), why: /ended 3: no such file/u },
    { what: "answers nothing", run: giving(0, "", ""), why: /its answer to --offers/u },
    {
      what: "isn't there",
      run: () => Promise.reject(new Error("spawn node ENOENT")),
      why: /ENOENT/u,
    },
  ])("is refused, saying why, where it $what", async ({ run, why }) => {
    // Act
    const program = await asked(SET, run);

    // Assert
    const { code, message } = plainError(errorOf(program));
    expect(code).toBe("CHECKS_NOT_STARTED");
    expect(message).toMatch(why);
    expect(message).toContain("pnpm check:direct");
  });
});
