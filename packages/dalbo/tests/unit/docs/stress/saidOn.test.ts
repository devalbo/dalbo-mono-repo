import { once } from "node:events";
import { PassThrough } from "node:stream";
import { filePathSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { toolArgSchema } from "#src/adapters/ports.ts";
import { bounded } from "#tests/stress/running/bounded.ts";
import { saidOn } from "#tests/stress/running/saidOn.ts";

/** What a stress case's command said, as it's read (slices 031e and 057j). */

// One of its tests starts a program (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe("what's said on a stream", () => {
  it("has each character whole, one that's cut between two chunks too", async () => {
    // Arrange
    const stream = new PassThrough();
    const said = saidOn(stream);
    const bytes = Buffer.from("sent to 🐞, and seen");

    // Act
    stream.write(bytes.subarray(0, 10));
    stream.end(bytes.subarray(10));
    await once(stream, "end");

    // Assert
    expect(said()).toBe("sent to 🐞, and seen");
  });
});

describe("a command that says something on stderr", () => {
  it("has it, beside what's on stdout and how it ended", async () => {
    // Arrange
    const workspace = filePathSchema.parse(tempFolder("dalbo-bounded-"));

    // Act
    const ran = await bounded(workspace, [toolArgSchema.parse("help")], null, {
      DALBO_TIMINGS: "1",
    });

    // Assert
    expect(ran).toMatchObject({ typed: "pnpm dalbo help", exit: 0, pastItsBound: false });
    expect(ran.stderr).toContain("dalbo: timings, in ms");
    expect(ran.stdout).toContain("dalbo");
  });
});
