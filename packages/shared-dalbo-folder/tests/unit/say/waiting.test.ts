import { describe, expect, it } from "vitest";
import { waitingLine } from "#src/say/waiting.ts";
import { checkRunSchema, suiteSchema } from "#src/sharedRecord.contract.ts";
import { having, runOf, suiteOf } from "#shared-test/rows.ts";

/** What a suite that waits says each minute (slice-031h2, Design 2). */

const RUN = runOf({});
const WAITS = { run: RUN, suites: [{ suite: suiteOf(RUN, {}), workers: [] }] };
const pid = suiteSchema.shape.pid.parse(77);

describe("a suite that waits", () => {
  it("names each that has workers, with whose it is, and none that waits", () => {
    // Arrange
    const running = [
      having(runOf({}), [1, 2], { pid }),
      having(runOf({ who: null, command: checkRunSchema.shape.command.parse("daily") }), [3], {
        pid,
      }),
      WAITS,
    ];

    // Act
    const line = waitingLine(4, running);

    // Assert
    expect(line).toBe(
      "waiting for 4 workers; held by dalbo:unit 2 (cl-rv1's check, process 77), dalbo:unit 1 (somebody's daily, process 77)",
    );
  });

  it("says it's behind others where nobody has any", () => {
    // Arrange
    const running = [WAITS];

    // Act
    const line = waitingLine(1, running);

    // Assert
    expect(line).toBe("waiting for 1 worker: those ahead are to have theirs first");
  });
});
