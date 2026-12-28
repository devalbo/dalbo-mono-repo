import { exitCodeSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  type Processes,
  toolArgSchema,
  toolOutputSchema,
  toolSchema,
} from "#src/adapters/ports.ts";
import { timingOn } from "#src/adapters/timings.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { noProcesses } from "#tests/helpers/git/scriptedGit.ts";
import { stepping } from "#tests/helpers/stepping.ts";

/** dalbo's own timings of the programs it runs (slice-002a1's plan, Design 1), over ones that answer at once. */

const GIT = toolSchema.parse("git");
const args = (...raw: readonly z.input<typeof toolArgSchema>[]) =>
  raw.map((arg) => toolArgSchema.parse(arg));
const answering: Processes = {
  ...noProcesses(),
  run: () =>
    Promise.resolve({
      code: exitCodeSchema.parse(0),
      stdout: toolOutputSchema.parse(""),
      stderr: toolOutputSchema.parse(""),
    }),
};

describe("dalbo's own timings of processes", () => {
  it("time each process by its tool and first argument, even when it fails", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const processes = timing.processes(answering);

    // Act
    await processes.run(GIT, args("rev-parse", "--show-toplevel"), path("/r"));
    await processes.run(GIT, args(), path("/r"));

    // Arrange
    const failing = timing.processes({
      ...noProcesses(),
      run: () => Promise.reject(new Error("no git")),
    });

    // Act, Assert
    await expect(failing.run(GIT, args("status"), path("/r"))).rejects.toThrow("no git");

    // Assert
    expect(timing.timings.report()).toBe(
      [
        "dalbo: timings, in ms, 14.0 in all:",
        "  git rev-parse  2.0",
        "  git  2.0",
        "  git status  2.0",
      ].join("\n"),
    );
  });
});
