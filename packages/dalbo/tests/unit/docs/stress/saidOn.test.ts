import { once } from "node:events";
import { PassThrough } from "node:stream";
import { describe, expect, it } from "vitest";
import { saidOn } from "#tests/stress/running/saidOn.ts";

/** What a stress case's command said, as it's read (slices 031e and 057j). */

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
