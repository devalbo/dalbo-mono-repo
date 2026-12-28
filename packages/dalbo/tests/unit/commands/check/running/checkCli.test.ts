import { exitCodeSchema } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import { type Context, toolOutputSchema } from "#src/adapters/ports.ts";
import { runCli } from "#src/cli/commands.ts";
import { cliWordSchema } from "#src/cli/words.ts";
import type { ChecksOutside } from "#src/commands/check/checkPorts.ts";
import { exitedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import type { Exited } from "#src/commands/check/followed.ts";
import { checksStoodIn } from "#tests/helpers/across/checks/checksStoodIn.ts";
import { fakeContext, path } from "#tests/helpers/fakeContext.ts";

/** `dalbo check` on the command line (slice-003a4). */

const OFFERS = {
  before: ["next-edit", "review"],
  unlessTyped: "next-edit",
  reviewing: ["docs", "tests"],
  checks: ["lint"],
  places: [],
};
const FILES = {
  "/repo/pnpm-workspace.yaml": "",
  "/repo/package.json": `{"dalbo":{"checksBy":["node","bin/checks.ts"]}}`,
};
const run: Context["processes"]["run"] = () =>
  Promise.resolve({
    code: exitCodeSchema.parse(0),
    stdout: toolOutputSchema.parse(JSON.stringify(OFFERS)),
    stderr: toolOutputSchema.parse(""),
  });

type Typed = readonly Parameters<typeof cliWordSchema.parse>[0][];
/** `dalbo check` typed with `words`, over a program that ends with `exited`; nobody is named, so it isn't recorded. */
const typed = async (words: Typed, exited: Exited) => {
  const { ctx, printed, printedError } = fakeContext({ files: FILES });
  const starts = vi.fn<ChecksOutside["starts"]>(() => Promise.resolve(exited));
  const exit = await runCli(
    { ...ctx, processes: { ...ctx.processes, run }, checks: checksStoodIn({ starts }) },
    ["check", ...words].map((word) => cliWordSchema.parse(word)),
    path("/repo"),
  );
  return { exit, starts, printed, printedError };
};

describe("dalbo check, typed", () => {
  it("asks the program for its first step where none is given, and says what isn't recorded", async () => {
    // Act
    const { exit, starts, printedError } = await typed([], exitedSchema.parse(0));

    // Assert
    expect(exit).toBe(0);
    expect(starts).toHaveBeenCalledExactlyOnceWith(
      "node",
      ["bin/checks.ts", "--before", "next-edit"],
      "/repo",
    );
    expect(printedError).toStrictEqual([
      "dalbo: not recorded: nobody's name is known: DALBO_AUTHOR names who runs it",
    ]);
  });

  it("hands on each word there is", async () => {
    // Arrange
    const words = ["--before", "review", "--reviewing", "docs", "--reviewing", "tests"];
    const through = ["--stop-at-first-failure", "--cached"];

    // Act
    const { starts } = await typed([...words, ...through], exitedSchema.parse(0));

    // Assert
    expect(starts).toHaveBeenCalledExactlyOnceWith(
      "node",
      ["bin/checks.ts", ...words, ...through],
      "/repo",
    );
  });
});

describe("the exit of dalbo check", () => {
  it.each([
    { exited: 3, exit: 3 },
    { exited: null, exit: 1 },
  ])("is $exit where the program's is $exited", async ({ exited, exit }) => {
    // Act
    const came = await typed([], exitedSchema.parse(exited));

    // Assert
    expect(came.exit).toBe(exit);
  });

  it("is dalbo's own for a refusal, with nothing started, for a step the program hasn't", async () => {
    // Act
    const { exit, starts, printed } = await typed(["--before", "lunch"], exitedSchema.parse(0));

    // Assert
    expect(exit).toBe(2);
    expect(starts).not.toHaveBeenCalled();
    expect(printed.join("\n")).toContain("NOT_OFFERED");
  });
});
