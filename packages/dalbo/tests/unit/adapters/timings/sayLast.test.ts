import { shownWords } from "dalbo-brands";
import { UNNAMED } from "dalbo-facts/shared-test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { timingOn } from "#src/adapters/timings/timings.ts";
import { watchedBy } from "#src/adapters/timings/watchedBy.ts";
import { stepping } from "./given.ts";

/** Node warns on stderr of an eleventh that listens for one thing, and a `dalbo cmd` may have as many lines in trouble (cl-rp1/799#9). */
const LINES = Array.from({ length: 11 }, (_each, at) => shownWords(`dalbo: trouble: ${at}`));

describe("many commands in trouble in one process (slice-033d, Design 6)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("have one listener for its end between them, and each its line, in turn", () => {
    // Arrange
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const before = process.listeners("exit");
    const timing = timingOn(stepping());
    const { trouble } = watchedBy(timing, UNNAMED, { inTest: false, limitMs: null }).trouble;

    // Act
    for (const line of LINES) trouble?.sayLast(line);
    const added = process.listeners("exit").filter((each) => !before.includes(each));
    for (const ends of added) ends(0);
    for (const ends of added) process.off("exit", ends);

    // Assert
    expect(added).toHaveLength(1);
    expect(write.mock.calls.flat().join("")).toBe(LINES.map((line) => `${line}\n`).join(""));
  });
});
