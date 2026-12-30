import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  keepTimings,
  stepNameSchema,
  stopwatch,
  type Timing,
  timingsFileOf,
  timingsSchema,
} from "#src/index.ts";
import { tempFolder } from "#src/inTests/tempFolders.ts";

/** The measuring helper (src/inTests/timings.ts; slice-022a, Designs 1 and 4). */

/** A clock that moves by the steps it's given, one a call. */
const clockOf = (...readings: readonly Timing["ms"][]) => {
  const left = readings.values();
  return () => left.next().value ?? 0;
};

describe("the stopwatch", () => {
  it("times each step in order, giving back what it ran", async () => {
    // Arrange
    const watch = stopwatch(clockOf(10, 25, 30, 31));

    // Act, Assert
    await expect(watch.step("spawn", () => Promise.resolve("ran"))).resolves.toBe("ran");

    // Act
    await watch.step("migrate", () => Promise.resolve());

    // Assert
    expect(watch.kept()).toStrictEqual([
      { step: "spawn", ms: 15 },
      { step: "migrate", ms: 1 },
    ]);
  });

  it("keeps a step that threw, and throws it on", async () => {
    // Arrange
    const watch = stopwatch(clockOf(0, 7));

    // Act, Assert
    await expect(watch.step("kill", () => Promise.reject(new Error("stopped")))).rejects.toThrow(
      "stopped",
    );
    expect(watch.kept()).toStrictEqual([{ step: "kill", ms: 7 }]);
  });
});

describe("the stopwatch, by its clock and its steps' names", () => {
  it("never keeps a negative time, should the clock go back", async () => {
    // Arrange
    const watch = stopwatch(clockOf(5, 3));

    // Act
    await watch.step("spawn", () => Promise.resolve());

    // Assert
    expect(watch.kept()).toStrictEqual([{ step: "spawn", ms: 0 }]);
  });

  it("reads the real clock when given none", async () => {
    // Arrange
    const watch = stopwatch(() => performance.now());

    // Act
    await watch.step("spawn", () => Promise.resolve());

    // Assert
    expect(watch.kept()[0]?.ms).toBeGreaterThanOrEqual(0);
  });

  it("refuses a step with no name", async () => {
    // Act, Assert
    await expect(
      stopwatch(() => performance.now()).step("", () => Promise.resolve()),
    ).rejects.toThrow("expected string to have >=1 characters");
  });
});

describe("the timings kept", () => {
  it("are a file per test file, beside the reports", () => {
    // Act, Assert
    expect(timingsFileOf("/a/b/storeRebuildHeld.test.ts")).toBe(
      ".check/numbers/timings/storeRebuildHeld.test.ts.json",
    );
  });

  it("are written under the package's folder, read back as they were", () => {
    // Arrange
    const root = tempFolder("timings-");

    // Act
    const file = keepTimings(root, "/a/b/rebuild.test.ts", [
      { step: stepNameSchema.parse("spawn"), ms: 12.5 },
    ]);

    // Assert
    expect(file).toBe(join(root, ".check/numbers/timings/rebuild.test.ts.json"));
    expect(timingsSchema.parse(JSON.parse(readFileSync(file, "utf8")))).toStrictEqual({
      file: "rebuild.test.ts",
      steps: [{ step: "spawn", ms: 12.5 }],
    });
  });
});
